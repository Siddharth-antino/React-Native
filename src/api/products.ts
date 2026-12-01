import { dummyJsonClient } from '@/api/client';

export const PAGE_LIMIT = 20;

export type SortField = 'title' | 'price';
export type SortOrder = 'asc' | 'desc';

export type SortOption = {
  sortBy: SortField;
  order: SortOrder;
};

export type Product = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  brand?: string;
  thumbnail: string;
  images: string[];
};

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

export type FetchProductsParams = {
  skip: number;
  limit?: number;
  search?: string;
  sortBy?: SortField;
  order?: SortOrder;
};

export function buildProductsRequest({
  skip,
  limit = PAGE_LIMIT,
  search = '',
  sortBy = 'title',
  order = 'asc',
}: FetchProductsParams) {
  const trimmedSearch = search.trim();
  const isSearch = trimmedSearch.length > 0;

  return {
    endpoint: isSearch ? '/products/search' : '/products',
    params: {
      ...(isSearch ? { q: trimmedSearch } : {}),
      limit,
      skip: Math.max(0, skip),
      sortBy,
      order,
    },
  };
}

export async function fetchProductsPage(params: FetchProductsParams): Promise<ProductsResponse> {
  const { endpoint, params: queryParams } = buildProductsRequest(params);
  const { data } = await dummyJsonClient.get<ProductsResponse>(endpoint, {
    params: queryParams,
  });
  return data;
}

export async function fetchProductById(id: number): Promise<Product> {
  const { data } = await dummyJsonClient.get<Product>(`/products/${id}`);
  return data;
}
