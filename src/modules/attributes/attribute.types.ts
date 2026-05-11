import { z } from 'zod';

export const DataTypeEnum = z.enum([
  'text',
  'number',
  'boolean',
  'select',
  'multi_select',
  'date',
  'color',
  'json',
]);

export type DataType = z.infer<typeof DataTypeEnum>;

export const AttributeOptionSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export type AttributeOption = z.infer<typeof AttributeOptionSchema>;

export const CreateAttributeSchema = z.object({
  tenantId: z.number(),
  attributeGroupId: z.number().optional(),
  name: z.string().min(1),
  slug: z.string().min(1),
  dataType: DataTypeEnum,
  unit: z.string().optional(),
  optionsJson: z.array(AttributeOptionSchema).optional(),
  isFilterable: z.boolean().default(false),
  isVariantable: z.boolean().default(false),
  isRequiredDefault: z.boolean().default(false),
  isSystem: z.boolean().default(false),
  createdByTenantId: z.number().optional(),
});

export type CreateAttributeDTO = z.infer<typeof CreateAttributeSchema>;

export const UpdateAttributeSchema = z.object({
  attributeGroupId: z.number().optional(),
  name: z.string().min(1).optional(),
  // slug and dataType are omitted because they are immutable once created/used
  unit: z.string().optional(),
  optionsJson: z.array(AttributeOptionSchema).optional(),
  isFilterable: z.boolean().optional(),
  isVariantable: z.boolean().optional(),
  isRequiredDefault: z.boolean().optional(),
  status: z.enum(['active', 'inactive', 'archived']).optional(),
});

export type UpdateAttributeDTO = z.infer<typeof UpdateAttributeSchema>;
