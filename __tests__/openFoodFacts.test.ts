import { openFoodFactsClient } from '@/api/client';
import { fetchProductByBarcode, parseOpenFoodFactsResponse } from '@/api/openFoodFacts';

jest.mock('@/api/client', () => ({
  openFoodFactsClient: {
    get: jest.fn(),
  },
}));

describe('openFoodFacts API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('extracts English product name, brand, and thumbnail from valid API payload', () => {
    const parsed = parseOpenFoodFactsResponse('3017620422003', {
      status: 1,
      product: {
        product_name: 'Nutella FR',
        product_name_en: 'Nutella',
        brands: 'Ferrero',
        image_front_small_url: 'https://images.openfoodfacts.org/nutella.jpg',
      },
    });

    expect(parsed).toEqual({
      found: true,
      barcode: '3017620422003',
      name: 'Nutella',
      brand: 'Ferrero',
      imageUri: 'https://images.openfoodfacts.org/nutella.jpg',
    });
  });

  it('returns found: false when product is missing or name is empty', () => {
    expect(parseOpenFoodFactsResponse('0000', { status: 0 })).toEqual({
      found: false,
      barcode: '0000',
    });
    expect(
      parseOpenFoodFactsResponse('1234', {
        status: 1,
        product: { product_name: '   ' },
      }),
    ).toEqual({
      found: false,
      barcode: '1234',
    });
  });

  it('fetchProductByBarcode handles blank codes without network call and requests v2 API for valid codes', async () => {
    await expect(fetchProductByBarcode('   ')).resolves.toEqual({
      found: false,
      barcode: '',
    });
    expect(openFoodFactsClient.get).not.toHaveBeenCalled();

    (openFoodFactsClient.get as jest.Mock).mockResolvedValueOnce({
      data: {
        status: 1,
        product: { product_name: 'Organic Oats' },
      },
    });

    const result = await fetchProductByBarcode(' 8901234567890 ');
    expect(openFoodFactsClient.get).toHaveBeenCalledWith(
      '/api/v2/product/8901234567890.json',
      expect.objectContaining({
        validateStatus: expect.any(Function),
      }),
    );
    expect(result).toEqual({
      found: true,
      barcode: '8901234567890',
      name: 'Organic Oats',
      brand: null,
      imageUri: null,
    });
  });
});
