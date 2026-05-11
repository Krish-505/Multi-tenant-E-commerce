import { db } from '@/lib/db';
import { products, importJobs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import type { RowError } from './import.validator';
import { ImportErrorReporter } from './import.error-reporter';

interface ValidatedRow {
  rowNumber: number;
  categoryId: number;
  coreFields: Record<string, string>;
  attributesJson: Record<string, unknown>;
  combinationJson: Record<string, string>;
  rawData: Record<string, string>;
}

/**
 * Executes validated rows from a CSV import job.
 * Supports partial success: one bad row does NOT abort the entire batch.
 * Each row is committed inside its own try/catch.
 */
export class ImportExecutor {
  static async execute(
    importJobId: number,
    tenantId: number,
    validRows: ValidatedRow[],
    actorId: string,
  ): Promise<{ successCount: number; extraErrors: RowError[] }> {
    let successCount = 0;
    const extraErrors: RowError[] = [];

    for (const row of validRows) {
      try {
        const { coreFields, categoryId, attributesJson } = row;

        await db.insert(products).values({
          tenantId,
          categoryId,
          name: coreFields.name,
          slug: coreFields.slug ?? coreFields.name.toLowerCase().replace(/\s+/g, '-'),
          sku: coreFields.sku,
          description: coreFields.description ?? null,
          price: coreFields.price ?? null,
          comparePrice: coreFields.compare_price ?? null,
          status: (coreFields.status as 'active' | 'draft' | 'archived') ?? 'draft',
          thumbnail: coreFields.thumbnail ?? null,
          attributesJson,
          metadataJson: {},
          createdBy: actorId,
          updatedBy: actorId,
        });

        successCount++;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unexpected error during row insert';
        extraErrors.push({
          rowNumber: row.rowNumber,
          errors: [message],
          rawData: row.rawData,
        });
      }
    }

    // Persist any execution-time errors
    if (extraErrors.length > 0) {
      await ImportErrorReporter.persistErrors(importJobId, extraErrors);
    }

    return { successCount, extraErrors };
  }
}
