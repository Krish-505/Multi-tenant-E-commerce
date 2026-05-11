import { ProductValidator } from '../products/product.validator';
import { db } from '@/lib/db';
import { categories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { ZodError } from 'zod';

export interface ParsedCsvRow {
  rowNumber: number;
  data: Record<string, string>;
}

export interface RowError {
  rowNumber: number;
  errors: string[];
  rawData: any;
}

export class ImportValidator {
  /**
   * Validates a batch of CSV rows. Collects errors without throwing,
   * enabling partial success imports.
   */
  static async validateBatch(tenantId: number, rows: ParsedCsvRow[]) {
    const validRows: any[] = [];
    const invalidRows: RowError[] = [];

    // Cache to avoid hitting DB for category schema on every row
    const categoryCache = new Map<string, number | null>();
    const schemaCache = new Map<number, any>();

    for (const row of rows) {
      const errors: string[] = [];
      const { data, rowNumber } = row;

      // 1. Resolve Category
      const categorySlug = data.category;
      if (!categorySlug) {
        errors.push("Missing 'category' column.");
      }

      let categoryId: number | null = null;
      if (categorySlug) {
        if (!categoryCache.has(categorySlug)) {
          const cat = await db.query.categories.findFirst({
            where: eq(categories.slug, categorySlug),
          });
          categoryCache.set(categorySlug, cat ? cat.id : null);
        }
        categoryId = categoryCache.get(categorySlug) || null;

        if (!categoryId) {
          errors.push(`Category '${categorySlug}' not found.`);
        }
      }

      // 2. Map Core Fields & Extract JSON Attributes
      const attributesJson: Record<string, any> = {};
      const combinationJson: Record<string, any> = {};
      const coreFields: Record<string, any> = {};

      for (const [key, value] of Object.entries(data)) {
        if (key.startsWith('attr:')) {
          const attrSlug = key.replace('attr:', '');
          attributesJson[attrSlug] = value;
        } else if (key.startsWith('var:')) {
          const varSlug = key.replace('var:', '');
          combinationJson[varSlug] = value;
        } else {
          coreFields[key] = value;
        }
      }

      // 3. Validate Attributes against Category Schema
      if (categoryId) {
        if (!schemaCache.has(categoryId)) {
          const schema = await ProductValidator.getValidationSchemaForCategory(tenantId, categoryId);
          schemaCache.set(categoryId, schema);
        }
        const schema = schemaCache.get(categoryId);

        try {
          // Parse attempts to cast or validates strictly
          const parsed = schema.parse(attributesJson);
          // Update attributesJson with parsed types (e.g. string "8" becomes number 8)
          Object.assign(attributesJson, parsed);
        } catch (err: unknown) {
          if (err instanceof ZodError) {
            for (const issue of err.issues) {
              const path = issue.path.map(String).join('.');
              errors.push(`Attribute Error (${path}): ${issue.message}`);
            }
          } else {
            errors.push('Invalid attributes provided.');
          }
        }
      }

      // 4. Basic Core Field Validation
      if (!coreFields.name) errors.push("Missing 'name'.");
      if (!coreFields.sku) errors.push("Missing 'sku'.");

      // Sort into valid/invalid
      if (errors.length > 0) {
        invalidRows.push({
          rowNumber,
          errors,
          rawData: data,
        });
      } else {
        validRows.push({
          rowNumber,
          categoryId,
          coreFields,
          attributesJson,
          combinationJson,
          rawData: data,
        });
      }
    }

    return { validRows, invalidRows };
  }
}
