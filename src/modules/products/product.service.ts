import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { CreateProductDTO, UpdateProductDTO } from './product.types';
import { ProductValidator } from './product.validator';

export class ProductService {
  /**
   * Creates a new product.
   * Enforces strict schema validation for attributesJson based on category.
   */
  static async createProduct(data: CreateProductDTO, actorId: string) {
    // 1. Strict validation of dynamic attributes
    const validatedAttributes = await ProductValidator.validateAttributes(
      data.tenantId,
      data.categoryId,
      data.attributesJson
    );

    // 2. Insert product
    const [product] = await db.insert(products).values({
      ...data,
      price: data.price ? data.price.toString() : null,
      comparePrice: data.comparePrice ? data.comparePrice.toString() : null,
      attributesJson: validatedAttributes,
      createdBy: actorId,
      updatedBy: actorId,
    }).returning();

    return product;
  }

  /**
   * Updates an existing product.
   */
  static async updateProduct(id: number, tenantId: number, data: UpdateProductDTO, actorId: string) {
    const existing = await db.query.products.findFirst({
      where: and(eq(products.id, id), eq(products.tenantId, tenantId)),
    });

    if (!existing) {
      throw new Error('Product not found');
    }

    let attributesJson = existing.attributesJson;

    // If attributes were provided, re-validate them against the category schema
    if (data.attributesJson) {
      const merged = {
        ...(existing.attributesJson as Record<string, unknown>),
        ...(data.attributesJson as Record<string, unknown>),
      };
      attributesJson = await ProductValidator.validateAttributes(
        tenantId,
        existing.categoryId,
        merged,
      );
    }

    const [updated] = await db.update(products)
      .set({
        ...data,
        price: data.price ? data.price.toString() : existing.price,
        comparePrice: data.comparePrice ? data.comparePrice.toString() : existing.comparePrice,
        attributesJson,
        updatedBy: actorId,
        updatedAt: new Date(),
      })
      .where(and(eq(products.id, id), eq(products.tenantId, tenantId)))
      .returning();

    return updated;
  }

  /**
   * Soft deletes a product.
   */
  static async softDeleteProduct(id: number, tenantId: number, actorId: string) {
    const [deleted] = await db.update(products)
      .set({
        deletedAt: new Date(),
        deletedBy: actorId,
        status: 'archived',
      })
      .where(and(eq(products.id, id), eq(products.tenantId, tenantId)))
      .returning();

    if (!deleted) {
      throw new Error('Product not found or cannot be deleted');
    }

    return deleted;
  }
}
