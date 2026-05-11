export interface SearchQuery {
  tenantId: number;
  categoryId?: number;
  keyword?: string;
  filters?: Record<string, any>; // maps to attribute slugs
  page?: number;
  limit?: number;
}

export interface SearchResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ISearchProvider {
  searchProducts(query: SearchQuery): Promise<SearchResult<any>>;
}
