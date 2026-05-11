import { db } from '@/lib/db';
import { productVariants, products } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { CreateVariantDTO, UpdateVariantDTO } from './variant.types';
import { CategoryAttributeService } from '../categories/category-attribute.service';

export class VariantService {
  /**
   * Validates if the combination JSON contains ONLY attributes that are marked as 'isVariantable'
   * for the product's category.
   */
  static async validateCombination(tenantId: number, categoryId: number, combinationJson: any) {
    const categoryAttributes = await CategoryAttributeService.getAttributesForCategory(tenantId, categoryId);

    const variantableSlugs = categoryAttributes
      .filter((ca) => ca.mapping.isVariantable || ca.attribute.isVariantable)
      .map((ca) => ca.attribute.slug);

    for (const key of Object.keys(combinationJson)) {
      if (!variantableSlugs.includes(key)) {
        throw new Error(`Attribute '${key}' is not allowed in a variant combination. It must be marked as variantable.`);
      }
    }

    return true;
  }

  static async createVariant(data: CreateVariantDTO, actorId: string) {
    // 1. Fetch product to get categoryId
    const product = await db.query.products.findFirst({
      where: and(eq(products.id, data.productId), eq(products.tenantId, data.tenantId)),
    });

    if (!product) {
      throw new Error('Product not found');
    }

    // 2. Validate combination
    await this.validateCombination(data.tenantId, product.categoryId, data.combinationJson);

    // 3. Create variant
    const [variant] = await db.insert(productVariants).values({
      ...data,
      price: data.price ? data.price.toString() : null,
      createdBy: actorId,
      updatedBy: actorId,
    }).returning();

    // 4. Update product hasVariants flag if needed
    if (!product.hasVariants) {
      await db.update(products)
        .set({ hasVariants: true })
        .where(eq(products.id, product.id));
    }

    return variant;
  }

  static async updateVariant(id: number, tenantId: number, data: UpdateVariantDTO, actorId: string) {
    const [updated] = await db.update(productVariants)
      .set({
        ...data,
        price: data.price ? data.price.toString() : undefined,
        updatedBy: actorId,
        updatedAt: new Date(),
      })
      .where(and(eq(productVariants.id, id), eq(productVariants.tenantId, tenantId)))
      .returning();

    if (!updated) {
      throw new Error('Variant not found');
    }

    return updated;
  }

  static async softDeleteVariant(id: number, tenantId: number, actorId: string) {
    const [deleted] = await db.update(productVariants)
      .set({
        deletedAt: new Date(),
        deletedBy: actorId,
        status: 'archived',
      })
      .where(and(eq(productVariants.id, id), eq(productVariants.tenantId, tenantId)))
      .returning();

    if (!deleted) {
      throw new Error('Variant not found');
    }

    return deleted;
  }
}
