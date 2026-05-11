import { headers } from 'next/headers';
import { db } from '../db';
import { tenants } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function getTenantFromRequest() {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  
  // For development, if localhost, we might default to tenant ID 1
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    // In a real app, you might parse subdomains like acme.localhost:3000
    // Here we'll just mock it or query the first tenant for simplicity
    const tenant = await db.query.tenants.findFirst();
    if (!tenant) {
      // Return a mock if DB is empty to allow initial setup
      return { id: 1, slug: 'demo', name: 'Demo Tenant' };
    }
    return tenant;
  }

  // Example: Extract subdomain
  const subdomain = host.split('.')[0];
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, subdomain)
  });

  if (!tenant) {
    throw new Error('Tenant not found');
  }

  return tenant;
}
