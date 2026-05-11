import { db } from '@/lib/db';
import { importJobErrors } from '@/lib/db/schema';
import type { RowError } from './import.validator';

export class ImportErrorReporter {
  /**
   * Persists a batch of row-level errors to the database for reporting.
   */
  static async persistErrors(importJobId: number, errors: RowError[]): Promise<void> {
    if (errors.length === 0) return;

    const records = errors.map((e) => ({
      importJobId,
      rowNumber: e.rowNumber,
      rawDataJson: e.rawData,
      errorMessage: e.errors.join(' | '),
    }));

    await db.insert(importJobErrors).values(records);
  }

  /**
   * Fetches all errors for a given import job.
   */
  static async getErrors(importJobId: number) {
    return db.query.importJobErrors.findMany({
      where: (tbl, { eq }) => eq(tbl.importJobId, importJobId),
      orderBy: (tbl, { asc }) => [asc(tbl.rowNumber)],
    });
  }
}
