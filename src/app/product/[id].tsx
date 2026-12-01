import { type InfiniteData, useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { fetchProductById, type Product, type ProductsResponse } from '@/api/products';
import { ScreenState } from '@/components/ScreenState';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { queryClient } from '@/services/queryClient';
import { productDetailStyles } from '@/styles/productDetail.styles';
import { commonStyles } from '@/theme';

function findCachedProduct(productId: number): Product | undefined {
  const cachedLists = queryClient.getQueriesData<InfiniteData<ProductsResponse>>({
    queryKey: ['products'],
  });

  for (const [, listData] of cachedLists) {
    if (!listData) {
      continue;
    }
    for (const page of listData.pages) {
      const match = page.products.find((item) => item.id === productId);
      if (match) {
        return match;
      }
    }
  }

  return undefined;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isOffline } = useNetworkStatus();
  const productId = Number(id);
  const isValidId = Number.isInteger(productId) && productId > 0;

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId),
    enabled: isValidId,
    initialData: () => (isValidId ? findCachedProduct(productId) : undefined),
  });

  if (!isValidId) {
    return (
      <ScreenState
        variant="error"
        title="Invalid product"
        message="This product ID could not be read."
      />
    );
  }

  if (isLoading) {
    return <ScreenState variant="loading" title="Loading product details..." />;
  }

  if (isError && !product) {
    return (
      <ScreenState
        variant="error"
        title="Could not load product"
        message={
          isOffline
            ? 'You are offline and this product is not cached yet.'
            : error.message
        }
        actionLabel={isOffline ? 'Offline — Retry Disabled' : 'Try Again'}
        actionDisabled={isOffline}
        onAction={() => void refetch()}
      />
    );
  }

  if (!product) {
    return (
      <ScreenState variant="empty" title="Product not found" message="No details available." />
    );
  }

  const heroImage = product.images[0] ?? product.thumbnail;

  function handleAddToPantry(selected: Product) {
    Alert.alert(
      'Coming in Next Phase',
      `"${selected.title}" will prefill the Add to Pantry form once we build My Pantry SQLite.`,
    );
  }

  return (
    <ScrollView
      style={commonStyles.flex1}
      contentContainerStyle={productDetailStyles.scrollContent}
    >
      <Image
        source={{ uri: heroImage }}
        style={productDetailStyles.heroImage}
        contentFit="contain"
      />

      <View style={productDetailStyles.content}>
        <View style={productDetailStyles.metaRow}>
          <View style={productDetailStyles.badge}>
            <Text style={productDetailStyles.badgeText}>{product.category}</Text>
          </View>
          <Text style={productDetailStyles.stockText}>
            Rating: {product.rating.toFixed(1)} | Stock: {product.stock}
          </Text>
        </View>

        <Text style={productDetailStyles.title}>{product.title}</Text>
        <Text style={productDetailStyles.price}>${product.price.toFixed(2)}</Text>

        <View>
          <Text style={productDetailStyles.sectionLabel}>Description</Text>
          <Text style={productDetailStyles.description}>{product.description}</Text>
        </View>

        <Pressable
          style={[commonStyles.primaryButton, productDetailStyles.addButton]}
          onPress={() => handleAddToPantry(product)}
        >
          <Text style={commonStyles.primaryButtonText}>Add to pantry</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
