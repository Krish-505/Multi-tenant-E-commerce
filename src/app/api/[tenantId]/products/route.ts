import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';
import { ProductService } from '@/modules/products/product.service';
import { CreateProductSchema } from '@/modules/products/product.types';

export async function GET(req: Request, { params }: { params: { tenantId: string } }) {
  const tenantId = parseInt(params.tenantId);
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get('categoryId');
  const page = parseInt(searchParams.get('page') ?? '1');
  const limit = parseInt(searchParams.get('limit') ?? '20');

  const conditions = [eq(products.tenantId, tenantId)];
  if (categoryId) conditions.push(eq(products.categoryId, parseInt(categoryId)));

  const data = await db.query.products.findMany({
    where: and(...conditions),
    limit,
    offset: (page - 1) * limit,
    orderBy: (tbl, { desc }) => [desc(tbl.createdAt)],
  });

  return NextResponse.json({ data, page, limit });
}

export async function POST(req: Request, { params }: { params: { tenantId: string } }) {
  const tenantId = parseInt(params.tenantId);
  const body = await req.json();

  const parsed = CreateProductSchema.safeParse({ ...body, tenantId });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  try {
    const product = await ProductService.createProduct(parsed.data, 'api-user');
    return NextResponse.json(product, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create product';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
