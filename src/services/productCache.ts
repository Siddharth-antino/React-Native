import { type InfiniteData } from '@tanstack/react-query';

import type { Product, ProductsResponse } from '@/api/products';
import { queryClient } from '@/services/queryClient';

function collectCachedProducts(): Product[] {
  const seen = new Map<number, Product>();

  const singleProducts = queryClient.getQueriesData<Product>({ queryKey: ['product'] });
  for (const [, product] of singleProducts) {
    if (product) {
      seen.set(product.id, product);
    }
  }

  const cachedLists = queryClient.getQueriesData<InfiniteData<ProductsResponse>>({
    queryKey: ['products'],
  });
  for (const [, listData] of cachedLists) {
    if (!listData) {
      continue;
    }
    for (const page of listData.pages) {
      for (const item of page.products) {
        if (!seen.has(item.id)) {
          seen.set(item.id, item);
        }
      }
    }
  }

  return Array.from(seen.values());
}

export function findCachedProductById(productId: number): Product | undefined {
  const directMatch = queryClient.getQueryData<Product>(['product', productId]);
  if (directMatch) {
    return directMatch;
  }
  return collectCachedProducts().find((item) => item.id === productId);
}

export function findCachedProductByImage(imageUri: string | null): Product | undefined {
  if (!imageUri) {
    return undefined;
  }
  return collectCachedProducts().find(
    (item) => item.thumbnail === imageUri || item.images.includes(imageUri),
  );
}
