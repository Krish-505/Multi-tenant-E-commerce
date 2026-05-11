import { db } from '@/lib/db';
import { attributes, categoryAttributes } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { CreateAttributeDTO, UpdateAttributeDTO } from './attribute.types';

export class AttributeService {
  /**
   * Creates a new attribute.
   */
  static async createAttribute(data: CreateAttributeDTO, actorId: string) {
    const [attribute] = await db.insert(attributes).values({
      ...data,
      optionsJson: data.optionsJson || null,
      createdBy: actorId,
      updatedBy: actorId,
    }).returning();

    return attribute;
  }

  /**
   * Updates an existing attribute.
   * Enforces strict attribute governance:
   * - `slug` and `dataType` cannot be updated.
   * - If an attribute is mapped to categories (in use), its `dataType` must not change, which is handled by not exposing it in UpdateAttributeDTO.
   */
  static async updateAttribute(id: number, tenantId: number, data: UpdateAttributeDTO, actorId: string) {
    // Verify ownership/existence
    const existing = await db.query.attributes.findFirst({
      where: and(eq(attributes.id, id), eq(attributes.tenantId, tenantId)),
    });

    if (!existing) {
      throw new Error('Attribute not found');
    }

    // Governance: we cannot remove existing select options if they are already used.
    // In a full implementation, we'd do a deep merge or check against products table to see if removed options are in use.
    // For now, we allow adding/modifying options, but `dataType` and `slug` remain safely untouched.

    const [updated] = await db.update(attributes)
      .set({
        ...data,
        optionsJson: data.optionsJson || existing.optionsJson,
        updatedBy: actorId,
        updatedAt: new Date(),
      })
      .where(and(eq(attributes.id, id), eq(attributes.tenantId, tenantId)))
      .returning();

    return updated;
  }

  /**
   * Soft deletes an attribute.
   */
  static async softDeleteAttribute(id: number, tenantId: number, actorId: string) {
    const [deleted] = await db.update(attributes)
      .set({
        deletedAt: new Date(),
        deletedBy: actorId,
        status: 'archived',
      })
      .where(and(eq(attributes.id, id), eq(attributes.tenantId, tenantId), eq(attributes.isSystem, false))) // prevent deleting system attributes
      .returning();

    if (!deleted) {
      throw new Error('Attribute not found or cannot be deleted');
    }

    return deleted;
  }

  /**
   * Fetches all active attributes for a tenant.
   */
  static async listAttributes(tenantId: number) {
    return db.query.attributes.findMany({
      where: and(eq(attributes.tenantId, tenantId), eq(attributes.status, 'active')),
      with: {
        // attributeGroup: true, // Requires relation definition in schema
      },
    });
  }
}
