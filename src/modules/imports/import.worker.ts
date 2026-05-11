import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { readFileSync } from 'fs';
import { db } from '@/lib/db';
import { importJobs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseCsvContent } from './import.parser';
import { ImportValidator } from './import.validator';
import { ImportExecutor } from './import.executor';
import { ImportErrorReporter } from './import.error-reporter';
import type { ImportJobPayload } from './import.types';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const SYSTEM_ACTOR = 'system:import-worker';

export const importWorker = new Worker<ImportJobPayload>(
  'csv-imports',
  async (job) => {
    const { importJobId, tenantId, filePath, dryRun } = job.data;

    // 1. Mark job as processing
    await db.update(importJobs)
      .set({ status: 'processing', updatedAt: new Date() })
      .where(eq(importJobs.id, importJobId));

    try {
      // 2. Read & parse CSV
      const csvContent = readFileSync(filePath, 'utf-8');
      const rows = parseCsvContent(csvContent);

      await db.update(importJobs)
        .set({ totalRows: rows.length })
        .where(eq(importJobs.id, importJobId));

      // 3. Validate all rows (dry-run stops here)
      const { validRows, invalidRows } = await ImportValidator.validateBatch(tenantId, rows);

      // 4. Persist validation-phase errors
      await ImportErrorReporter.persistErrors(importJobId, invalidRows);

      if (dryRun) {
        await db.update(importJobs)
          .set({
            status: 'completed',
            successRows: 0,
            failedRows: invalidRows.length,
            updatedAt: new Date(),
          })
          .where(eq(importJobs.id, importJobId));

        return { dryRun: true, totalRows: rows.length, invalidRows: invalidRows.length };
      }

      // 5. Execute valid rows
      const { successCount, extraErrors } = await ImportExecutor.execute(
        importJobId,
        tenantId,
        validRows as any,
        SYSTEM_ACTOR,
      );

      const totalFailed = invalidRows.length + extraErrors.length;
      const finalStatus = totalFailed === rows.length
        ? 'failed'
        : totalFailed > 0
          ? 'partial_success'
          : 'completed';

      // 6. Update final job status
      await db.update(importJobs)
        .set({
          status: finalStatus,
          successRows: successCount,
          failedRows: totalFailed,
          updatedAt: new Date(),
        })
        .where(eq(importJobs.id, importJobId));

      return { totalRows: rows.length, successCount, totalFailed, finalStatus };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Fatal import error';
      await db.update(importJobs)
        .set({ status: 'failed', updatedAt: new Date() })
        .where(eq(importJobs.id, importJobId));
      throw new Error(message); // BullMQ will handle retry
    }
  },
  {
    connection,
    concurrency: 2,
  },
);

importWorker.on('completed', (job, result) => {
  console.log(`[ImportWorker] Job ${job.id} completed`, result);
});

importWorker.on('failed', (job, err) => {
  console.error(`[ImportWorker] Job ${job?.id} failed`, err.message);
});
