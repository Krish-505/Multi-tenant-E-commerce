import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getTenantFromRequest } from '@/lib/tenant/server';
import ProductsClient from './client';

export default async function ProductsPage() {
  const tenant = await getTenantFromRequest();

  // Fetch real data from the database
  const items = await db.query.products.findMany({
    where: eq(products.tenantId, tenant.id),
    orderBy: [desc(products.id)],
  });

  return <ProductsClient initialProducts={items as any} />;
}
