import { db } from '@/lib/db';
import { categories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getTenantFromRequest } from '@/lib/tenant/server';
import NewProductClient from './client';

export default async function NewProductPage() {
  const tenant = await getTenantFromRequest();

  // Fetch categories to populate the dropdown
  const categoryList = await db.query.categories.findMany({
    where: eq(categories.tenantId, tenant.id),
  });

  return <NewProductClient categories={categoryList as any} />;
}
