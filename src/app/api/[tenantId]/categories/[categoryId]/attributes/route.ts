import { NextResponse } from 'next/server';
import { CategoryAttributeService } from '@/modules/categories/category-attribute.service';

export async function GET(
  req: Request,
  { params }: { params: { tenantId: string; categoryId: string } }
) {
  const tenantId = parseInt(params.tenantId);
  const categoryId = parseInt(params.categoryId);
  const data = await CategoryAttributeService.getAttributesForCategory(tenantId, categoryId);
  return NextResponse.json(data);
}
