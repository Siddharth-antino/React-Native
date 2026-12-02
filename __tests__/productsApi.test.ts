import { dummyJsonClient } from '@/api/client';
import { buildProductsRequest, fetchProductsPage, PAGE_LIMIT } from '@/api/products';

jest.mock('@/api/client', () => ({
  dummyJsonClient: {
    get: jest.fn(),
  },
}));

describe('products API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('builds /products request for default catalogue listing', () => {
    const request = buildProductsRequest({ skip: 20, sortBy: 'price', order: 'desc' });

    expect(request).toEqual({
      endpoint: '/products',
      params: {
        limit: PAGE_LIMIT,
        skip: 20,
        sortBy: 'price',
        order: 'desc',
      },
    });
  });

  it('builds /products/search request with trimmed query and clamps negative skip', () => {
    const request = buildProductsRequest({
      skip: -10,
      limit: 15,
      search: '  milk  ',
      sortBy: 'title',
      order: 'asc',
    });

    expect(request).toEqual({
      endpoint: '/products/search',
      params: {
        q: 'milk',
        limit: 15,
        skip: 0,
        sortBy: 'title',
        order: 'asc',
      },
    });
  });

  it('fetchProductsPage delegates request parameters to dummyJsonClient', async () => {
    const mockResponse = {
      products: [],
      total: 0,
      skip: 0,
      limit: PAGE_LIMIT,
    };
    (dummyJsonClient.get as jest.Mock).mockResolvedValueOnce({ data: mockResponse });

    const data = await fetchProductsPage({ skip: 0, search: 'apple' });

    expect(dummyJsonClient.get).toHaveBeenCalledWith('/products/search', {
      params: {
        q: 'apple',
        limit: PAGE_LIMIT,
        skip: 0,
        sortBy: 'title',
        order: 'asc',
      },
    });
    expect(data).toEqual(mockResponse);
  });
});
