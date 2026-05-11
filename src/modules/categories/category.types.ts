import { z } from 'zod';

export const MapAttributeToCategorySchema = z.object({
  attributeId: z.number(),
  categoryId: z.number(),
  isRequired: z.boolean().default(false),
  isFilterable: z.boolean().default(false),
  isVariantable: z.boolean().default(false),
  sortOrder: z.number().default(0),
  defaultValueJson: z.any().optional(),
});

export type MapAttributeToCategoryDTO = z.infer<typeof MapAttributeToCategorySchema>;
