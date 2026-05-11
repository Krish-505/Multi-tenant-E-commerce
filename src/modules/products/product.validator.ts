import { z } from 'zod';
import { CategoryAttributeService } from '../categories/category-attribute.service';

/**
 * Builds a dynamic Zod schema for a product's `attributesJson`
 * based on the category it belongs to.
 */
export class ProductValidator {
  static async getValidationSchemaForCategory(tenantId: number, categoryId: number) {
    const categoryAttributes = await CategoryAttributeService.getAttributesForCategory(tenantId, categoryId);

    const schemaShape: Record<string, z.ZodTypeAny> = {};

    for (const item of categoryAttributes) {
      const { attribute, mapping } = item;
      let fieldSchema: z.ZodTypeAny;

      switch (attribute.dataType) {
        case 'number':
          fieldSchema = z.number();
          break;
        case 'boolean':
          fieldSchema = z.boolean();
          break;
        case 'select':
          fieldSchema = z.string();
          break;
        case 'multi_select':
          fieldSchema = z.array(z.string());
          break;
        case 'date':
          fieldSchema = z.string().datetime();
          break;
        case 'json':
          fieldSchema = z.any();
          break;
        case 'text':
        default:
          fieldSchema = z.string();
          break;
      }

      if (!mapping.isRequired) {
        fieldSchema = fieldSchema.optional().nullable();
      }

      schemaShape[attribute.slug] = fieldSchema;
    }

    // Use passthrough to allow dynamic ad-hoc attributes not mapped to the category yet
    return z.object(schemaShape).passthrough();
  }

  /**
   * Validates the provided attributes JSON against the category's strict schema.
   */
  static async validateAttributes(tenantId: number, categoryId: number, attributesJson: any) {
    const schema = await this.getValidationSchemaForCategory(tenantId, categoryId);
    return schema.parse(attributesJson);
  }
}
