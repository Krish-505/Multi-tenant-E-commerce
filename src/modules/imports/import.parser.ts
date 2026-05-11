import Papa from 'papaparse';
import type { ParsedCsvRow } from './import.validator';

const CORE_COLUMNS = ['name', 'sku', 'price', 'compare_price', 'description', 'status', 'category', 'brand', 'thumbnail'];

/**
 * Parses a raw CSV string into structured ParsedCsvRow objects.
 * Detects attr: and var: column prefixes automatically.
 */
export function parseCsvContent(csvContent: string): ParsedCsvRow[] {
  const result = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
    transform: (value) => value.trim(),
  });

  if (result.errors.length > 0) {
    const fatalErrors = result.errors.filter((e) => e.type === 'FieldMismatch' || !result.data.length);
    if (fatalErrors.length > 0) {
      throw new Error(`CSV parse error: ${fatalErrors.map((e) => e.message).join(', ')}`);
    }
  }

  return result.data.map((row, index) => ({
    rowNumber: index + 2, // 1-indexed, account for header
    data: row,
  }));
}

/**
 * Detects what attribute/variant columns are present in the CSV.
 */
export function detectCsvColumns(csvContent: string): {
  coreColumns: string[];
  attrColumns: string[];
  varColumns: string[];
} {
  const result = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    preview: 1,
  });

  const headers = result.meta.fields || [];
  return {
    coreColumns: headers.filter((h) => CORE_COLUMNS.includes(h)),
    attrColumns: headers.filter((h) => h.startsWith('attr:')).map((h) => h.replace('attr:', '')),
    varColumns: headers.filter((h) => h.startsWith('var:')).map((h) => h.replace('var:', '')),
  };
}
