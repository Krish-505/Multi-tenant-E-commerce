import { z } from 'zod';

export const CreateVariantSchema = z.object({
  tenantId: z.number(),
  productId: z.number(),
  sku: z.string().min(1),
  barcode: z.string().optional(),
  price: z.number().optional(),
  stock: z.number().default(0),
  image: z.string().url().optional(),
  combinationJson: z.record(z.string(), z.string()).default({}),
});

export type CreateVariantDTO = z.infer<typeof CreateVariantSchema>;

export const UpdateVariantSchema = z.object({
  sku: z.string().min(1).optional(),
  barcode: z.string().optional(),
  price: z.number().optional(),
  stock: z.number().optional(),
  image: z.string().url().optional(),
  status: z.enum(['active', 'archived']).optional(),
});

export type UpdateVariantDTO = z.infer<typeof UpdateVariantSchema>;
