import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { importJobs } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { enqueueImportJob } from '@/modules/imports/import.queue';
import { parseCsvContent } from '@/modules/imports/import.parser';
import { ImportValidator } from '@/modules/imports/import.validator';
import { ImportErrorReporter } from '@/modules/imports/import.error-reporter';

export async function POST(req: Request, { params }: { params: { tenantId: string } }) {
  const tenantId = parseInt(params.tenantId);
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const dryRun = formData.get('dryRun') === 'true';

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
  }

  const csvContent = await file.text();
  const rows = parseCsvContent(csvContent);

  // For dry-run: validate inline and return preview immediately
  if (dryRun) {
    const { validRows, invalidRows } = await ImportValidator.validateBatch(tenantId, rows);
    return NextResponse.json({
      dryRun: true,
      totalRows: rows.length,
      validCount: validRows.length,
      invalidCount: invalidRows.length,
      errors: invalidRows,
    });
  }

  // Create import job record
  const [job] = await db.insert(importJobs).values({
    tenantId,
    fileName: file.name,
    status: 'pending',
    totalRows: rows.length,
  }).returning();

  // Write file to temp path for worker to read
  const tmpPath = join(tmpdir(), `import-${job.id}-${Date.now()}.csv`);
  writeFileSync(tmpPath, csvContent, 'utf-8');

  // Enqueue background job
  await enqueueImportJob({
    importJobId: job.id,
    tenantId,
    filePath: tmpPath,
    dryRun: false,
  });

  return NextResponse.json({
    message: 'Import job enqueued',
    importJobId: job.id,
    status: 'pending',
  }, { status: 202 });
}

export async function GET(req: Request, { params }: { params: { tenantId: string } }) {
  const tenantId = parseInt(params.tenantId);
  const jobs = await db.query.importJobs.findMany({
    where: (tbl, { eq }) => eq(tbl.tenantId, tenantId),
    orderBy: (tbl, { desc }) => [desc(tbl.createdAt)],
    limit: 50,
  });
  return NextResponse.json(jobs);
}
