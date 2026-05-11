import { ISearchProvider, SearchQuery, SearchResult } from './search.types';
import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { eq, and, sql, ilike } from 'drizzle-orm';

/**
 * Default PostgreSQL JSONB Implementation.
 * Easily swappable with Elasticsearch, Meilisearch, etc.
 */
export class PostgresSearchProvider implements ISearchProvider {
  async searchProducts(query: SearchQuery): Promise<SearchResult<any>> {
    const { tenantId, categoryId, keyword, filters, page = 1, limit = 20 } = query;
    const offset = (page - 1) * limit;

    const conditions = [
      eq(products.tenantId, tenantId),
      eq(products.status, 'active'),
    ];

    if (categoryId) {
      conditions.push(eq(products.categoryId, categoryId));
    }

    if (keyword) {
      conditions.push(ilike(products.name, `%${keyword}%`));
    }

    // Dynamic JSONB Filtering
    if (filters && Object.keys(filters).length > 0) {
      // In Drizzle, querying inside JSONB dynamically looks like this:
      // attributes_json @> '{"ram": 8}'
      const jsonFilter = JSON.stringify(filters);
      conditions.push(sql`${products.attributesJson} @> ${jsonFilter}::jsonb`);
    }

    const whereClause = and(...conditions);

    // Get paginated results
    const data = await db.query.products.findMany({
      where: whereClause,
      limit,
      offset,
    });

    // Get total count
    const [countResult] = await db.select({ count: sql<number>`count(*)` })
      .from(products)
      .where(whereClause);

    return {
      data,
      total: Number(countResult.count),
      page,
      limit,
    };
  }
}

// Factory or DI container could provide this dynamically in the future
export const SearchService = new PostgresSearchProvider();
