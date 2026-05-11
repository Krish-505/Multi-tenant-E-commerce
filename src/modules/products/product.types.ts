import { z } from 'zod';

export const CreateProductSchema = z.object({
  tenantId: z.number(),
  categoryId: z.number(),
  brandId: z.number().optional(),
  name: z.string().min(1),
  slug: z.string().min(1),
  sku: z.string().min(1),
  description: z.string().optional(),
  price: z.number().optional(),
  comparePrice: z.number().optional(),
  thumbnail: z.string().url().optional(),
  hasVariants: z.boolean().default(false),
  attributesJson: z.record(z.string(), z.unknown()).default({}),
  metadataJson: z.record(z.string(), z.unknown()).default({}),
});

export type CreateProductDTO = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = z.object({
  brandId: z.number().optional(),
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  sku: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  comparePrice: z.number().optional(),
  status: z.enum(['active', 'draft', 'archived']).optional(),
  thumbnail: z.string().url().optional(),
  hasVariants: z.boolean().optional(),
  attributesJson: z.record(z.string(), z.unknown()).optional(),
  metadataJson: z.record(z.string(), z.unknown()).optional(),
});

export type UpdateProductDTO = z.infer<typeof UpdateProductSchema>;
