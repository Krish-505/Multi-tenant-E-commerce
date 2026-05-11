import { NextResponse } from 'next/server';
import { ProductService } from '@/modules/products/product.service';
import { getTenantFromRequest } from '@/lib/tenant/server';

export async function POST(req: Request) {
  try {
    const tenant = await getTenantFromRequest();
    const data = await req.json();

    const product = await ProductService.createProduct({
      ...data,
      tenantId: tenant.id,
      slug: data.name.toLowerCase().replace(/\s+/g, '-'),
    }, 'admin-user');

    return NextResponse.json(product);
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
