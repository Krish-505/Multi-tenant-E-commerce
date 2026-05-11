import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  jsonb,
  boolean,
  integer,
  decimal,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// Helper for standard audit fields
const auditFields = {
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
  createdBy: varchar('created_by', { length: 255 }),
  updatedBy: varchar('updated_by', { length: 255 }),
  deletedBy: varchar('deleted_by', { length: 255 }),
};

export const tenants = pgTable('tenants', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  status: varchar('status', { length: 50 }).default('active').notNull(),
  ...auditFields,
});

export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    parentId: integer('parent_id'),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    description: text('description'),
    status: varchar('status', { length: 50 }).default('active').notNull(),
    ...auditFields,
  },
  (table) => [uniqueIndex('idx_categories_tenant_slug').on(table.tenantId, table.slug)]
);

export const brands = pgTable(
  'brands',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    ...auditFields,
  },
  (table) => [uniqueIndex('idx_brands_tenant_slug').on(table.tenantId, table.slug)]
);

export const attributeGroups = pgTable(
  'attribute_groups',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    description: text('description'),
    sortOrder: integer('sort_order').default(0).notNull(),
    ...auditFields,
  },
  (table) => [uniqueIndex('idx_attr_groups_tenant_slug').on(table.tenantId, table.slug)]
);

export const attributes = pgTable(
  'attributes',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    attributeGroupId: integer('attribute_group_id').references(() => attributeGroups.id),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    dataType: varchar('data_type', { length: 50 }).notNull(), // text, number, boolean, select, multi_select, date, etc.
    unit: varchar('unit', { length: 50 }),
    optionsJson: jsonb('options_json'), // for select/multi_select
    isFilterable: boolean('is_filterable').default(false).notNull(),
    isVariantable: boolean('is_variantable').default(false).notNull(),
    isRequiredDefault: boolean('is_required_default').default(false).notNull(),
    isSystem: boolean('is_system').default(false).notNull(),
    createdByTenantId: integer('created_by_tenant_id').references(() => tenants.id),
    status: varchar('status', { length: 50 }).default('active').notNull(),
    ...auditFields,
  },
  (table) => [uniqueIndex('idx_attributes_tenant_slug').on(table.tenantId, table.slug)]
);

export const categoryAttributes = pgTable(
  'category_attributes',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    categoryId: integer('category_id')
      .notNull()
      .references(() => categories.id),
    attributeId: integer('attribute_id')
      .notNull()
      .references(() => attributes.id),
    isRequired: boolean('is_required').default(false).notNull(),
    isFilterable: boolean('is_filterable').default(false).notNull(),
    isVariantable: boolean('is_variantable').default(false).notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    defaultValueJson: jsonb('default_value_json'),
    ...auditFields,
  },
  (table) => [uniqueIndex('idx_cat_attr_tenant_cat_attr').on(table.tenantId, table.categoryId, table.attributeId)]
);

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    categoryId: integer('category_id')
      .notNull()
      .references(() => categories.id),
    brandId: integer('brand_id').references(() => brands.id),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    sku: varchar('sku', { length: 255 }).notNull(),
    description: text('description'),
    price: decimal('price', { precision: 12, scale: 2 }),
    comparePrice: decimal('compare_price', { precision: 12, scale: 2 }),
    status: varchar('status', { length: 50 }).default('active').notNull(),
    thumbnail: varchar('thumbnail', { length: 1024 }),
    hasVariants: boolean('has_variants').default(false).notNull(),
    attributesJson: jsonb('attributes_json').default({}).notNull(),
    metadataJson: jsonb('metadata_json').default({}).notNull(),
    ...auditFields,
  },
  (table) => [
    uniqueIndex('idx_products_tenant_slug').on(table.tenantId, table.slug),
    uniqueIndex('idx_products_tenant_sku').on(table.tenantId, table.sku),
    // Standard GIN index won't work perfectly in this definition without raw SQL,
    // but we can define an index block. In migrations we might add raw SQL for GIN.
    index('idx_products_attributes').using('gin', table.attributesJson),
  ]
);

export const productVariants = pgTable(
  'product_variants',
  {
    id: serial('id').primaryKey(),
    tenantId: integer('tenant_id')
      .notNull()
      .references(() => tenants.id),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id),
    sku: varchar('sku', { length: 255 }).notNull(),
    barcode: varchar('barcode', { length: 255 }),
    price: decimal('price', { precision: 12, scale: 2 }),
    stock: integer('stock').default(0).notNull(),
    image: varchar('image', { length: 1024 }),
    combinationJson: jsonb('combination_json').default({}).notNull(),
    status: varchar('status', { length: 50 }).default('active').notNull(),
    ...auditFields,
  },
  (table) => [
    uniqueIndex('idx_variants_tenant_sku').on(table.tenantId, table.sku),
    index('idx_variants_combination').using('gin', table.combinationJson),
  ]
);

export const productImages = pgTable('product_images', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id')
    .notNull()
    .references(() => tenants.id),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  variantId: integer('variant_id').references(() => productVariants.id),
  url: varchar('url', { length: 1024 }).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  isPrimary: boolean('is_primary').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const importJobs = pgTable('import_jobs', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id')
    .notNull()
    .references(() => tenants.id),
  fileName: varchar('file_name', { length: 512 }).notNull(),
  status: varchar('status', { length: 50 }).default('pending').notNull(), // pending, processing, completed, failed, partial_success
  totalRows: integer('total_rows').default(0).notNull(),
  successRows: integer('success_rows').default(0).notNull(),
  failedRows: integer('failed_rows').default(0).notNull(),
  errorReportUrl: varchar('error_report_url', { length: 1024 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const importJobErrors = pgTable('import_job_errors', {
  id: serial('id').primaryKey(),
  importJobId: integer('import_job_id')
    .notNull()
    .references(() => importJobs.id),
  rowNumber: integer('row_number').notNull(),
  rawDataJson: jsonb('raw_data_json').notNull(),
  errorMessage: text('error_message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
