import { db } from '@/lib/db';
import { categoryAttributes, attributes } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { MapAttributeToCategoryDTO } from './category.types';

export class CategoryAttributeService {
  /**
   * Maps an attribute to a category.
   * This drives the dynamic form and validation engine.
   */
  static async mapAttribute(tenantId: number, data: MapAttributeToCategoryDTO, actorId: string) {
    // Check if mapping already exists
    const existing = await db.query.categoryAttributes.findFirst({
      where: and(
        eq(categoryAttributes.tenantId, tenantId),
        eq(categoryAttributes.categoryId, data.categoryId),
        eq(categoryAttributes.attributeId, data.attributeId)
      ),
    });

    if (existing) {
      // Update existing mapping
      const [updated] = await db.update(categoryAttributes)
        .set({
          ...data,
          updatedBy: actorId,
          updatedAt: new Date(),
        })
        .where(eq(categoryAttributes.id, existing.id))
        .returning();
      return updated;
    }

    // Create new mapping
    const [created] = await db.insert(categoryAttributes)
      .values({
        ...data,
        tenantId,
        createdBy: actorId,
        updatedBy: actorId,
      })
      .returning();

    return created;
  }

  /**
   * Fetches all attributes mapped to a specific category.
   * This is used by the frontend to render the dynamic form and by the validation engine.
   */
  static async getAttributesForCategory(tenantId: number, categoryId: number) {
    // In Drizzle, we might use a query builder with joins to get full attribute details
    const results = await db.select({
      mapping: categoryAttributes,
      attribute: attributes,
    })
    .from(categoryAttributes)
    .innerJoin(attributes, eq(categoryAttributes.attributeId, attributes.id))
    .where(
      and(
        eq(categoryAttributes.tenantId, tenantId),
        eq(categoryAttributes.categoryId, categoryId),
        // optionally check if attribute is active/not deleted
      )
    )
    .orderBy(categoryAttributes.sortOrder);

    return results;
  }
}
