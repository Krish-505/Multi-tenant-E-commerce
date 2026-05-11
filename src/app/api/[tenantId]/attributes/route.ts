import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attributes } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';
import { AttributeService } from '@/modules/attributes/attribute.service';
import { CreateAttributeSchema } from '@/modules/attributes/attribute.types';

export async function GET(req: Request, { params }: { params: { tenantId: string } }) {
  const tenantId = parseInt(params.tenantId);
  const data = await db.query.attributes.findMany({
    where: and(eq(attributes.tenantId, tenantId), eq(attributes.status, 'active')),
    orderBy: (tbl, { asc }) => [asc(tbl.name)],
  });
  return NextResponse.json(data);
}

export async function POST(req: Request, { params }: { params: { tenantId: string } }) {
  const tenantId = parseInt(params.tenantId);
  const body = await req.json();

  const parsed = CreateAttributeSchema.safeParse({ ...body, tenantId });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  try {
    const attribute = await AttributeService.createAttribute(parsed.data, 'api-user');
    return NextResponse.json(attribute, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create attribute';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
