import { openFoodFactsClient } from '@/api/client';

type OpenFoodFactsProductPayload = {
  product_name?: string;
  product_name_en?: string;
  brands?: string;
  image_front_small_url?: string;
  image_url?: string;
};

type OpenFoodFactsApiResponse = {
  code?: string;
  status?: number;
  status_verbose?: string;
  product?: OpenFoodFactsProductPayload;
};

export type BarcodeLookupResult =
  | {
      found: true;
      barcode: string;
      name: string;
      brand: string | null;
      imageUri: string | null;
    }
  | {
      found: false;
      barcode: string;
    };

export function parseOpenFoodFactsResponse(
  barcode: string,
  payload: OpenFoodFactsApiResponse,
): BarcodeLookupResult {
  const product = payload.product;
  if (payload.status !== 1 || !product) {
    return { found: false, barcode };
  }

  const rawName = product.product_name_en ?? product.product_name ?? '';
  const trimmedName = rawName.trim();
  if (!trimmedName) {
    return { found: false, barcode };
  }

  const brand = product.brands?.trim() || null;
  const imageUri = product.image_front_small_url?.trim() || product.image_url?.trim() || null;

  return {
    found: true,
    barcode,
    name: trimmedName,
    brand,
    imageUri,
  };
}

export async function fetchProductByBarcode(rawBarcode: string): Promise<BarcodeLookupResult> {
  const barcode = rawBarcode.trim();
  if (!barcode) {
    return { found: false, barcode: '' };
  }

  const { data } = await openFoodFactsClient.get<OpenFoodFactsApiResponse>(
    `/api/v2/product/${encodeURIComponent(barcode)}.json`,
    {
      params: {
        fields: 'product_name,product_name_en,brands,image_front_small_url,image_url',
      },
      headers: {
        'User-Agent': 'PantryTracker/1.0 (Android; Expo)',
      },
      validateStatus: (status) => status === 200 || status === 404,
    },
  );

  return parseOpenFoodFactsResponse(barcode, data);
}
