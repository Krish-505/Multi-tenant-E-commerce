import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../src/lib/db/schema';

// Load .env.local explicitly
config({ path: '.env.local' });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing in .env.local');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

async function main() {
  console.log('🌱 Seeding database...');

  try {
    // 1. Create a Tenant
    const [tenant] = await db.insert(schema.tenants).values({
      name: 'Demo Store',
      slug: 'demo-store',
      status: 'active',
      createdBy: 'system',
    }).returning();

    console.log(`✅ Created tenant: ${tenant.name} (ID: ${tenant.id})`);

    // 2. Create some Categories
    const [electronics] = await db.insert(schema.categories).values({
      tenantId: tenant.id,
      name: 'Electronics',
      slug: 'electronics',
      description: 'Gadgets and devices',
      status: 'active',
      createdBy: 'system',
    }).returning();

    const [clothing] = await db.insert(schema.categories).values({
      tenantId: tenant.id,
      name: 'Clothing',
      slug: 'clothing',
      description: 'Apparel and accessories',
      status: 'active',
      createdBy: 'system',
    }).returning();

    console.log(`✅ Created categories: Electronics, Clothing`);

    // 3. Create Attribute Group
    const [generalAttrGroup] = await db.insert(schema.attributeGroups).values({
      tenantId: tenant.id,
      name: 'General Properties',
      slug: 'general-properties',
      description: 'Basic product properties',
      sortOrder: 0,
      createdBy: 'system',
    }).returning();

    // 4. Create some Attributes
    const [colorAttr] = await db.insert(schema.attributes).values({
      tenantId: tenant.id,
      attributeGroupId: generalAttrGroup.id,
      name: 'Color',
      slug: 'color',
      dataType: 'text',
      isVariantable: true,
      isFilterable: true,
      status: 'active',
      createdBy: 'system',
    }).returning();

    const [sizeAttr] = await db.insert(schema.attributes).values({
      tenantId: tenant.id,
      attributeGroupId: generalAttrGroup.id,
      name: 'Size',
      slug: 'size',
      dataType: 'text',
      isVariantable: true,
      isFilterable: true,
      status: 'active',
      createdBy: 'system',
    }).returning();

    console.log(`✅ Created attributes: Color, Size`);

    // 5. Link Attributes to Categories
    await db.insert(schema.categoryAttributes).values([
      {
        tenantId: tenant.id,
        categoryId: clothing.id,
        attributeId: colorAttr.id,
        isVariantable: true,
        isFilterable: true,
        sortOrder: 1,
      },
      {
        tenantId: tenant.id,
        categoryId: clothing.id,
        attributeId: sizeAttr.id,
        isVariantable: true,
        isFilterable: true,
        sortOrder: 2,
      },
      {
        tenantId: tenant.id,
        categoryId: electronics.id,
        attributeId: colorAttr.id,
        isVariantable: true,
        isFilterable: true,
        sortOrder: 1,
      }
    ]);

    console.log('🎉 Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await pool.end();
  }
}

main();
