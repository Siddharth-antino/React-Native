import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { fetchProductById, type Product } from '@/api/products';
import { ScreenState } from '@/components/ScreenState';
import { ProductDetailSkeleton } from '@/components/SkeletonLoaders';
import { getProductQuantityInPantry } from '@/db/pantryRepository';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { findCachedProductById } from '@/services/productCache';
import { createProductDetailStyles } from '@/styles/productDetail.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isOffline } = useNetworkStatus();
  const { commonStyles } = useAppTheme();
  const productDetailStyles = useThemedStyles(createProductDetailStyles);
  const productId = Number(id);
  const isValidId = Number.isInteger(productId) && productId > 0;

  const [usedInPantry, setUsedInPantry] = useState(0);

  const loadUsedStock = useCallback(() => {
    if (!isValidId) {
      return;
    }
    try {
      setUsedInPantry(getProductQuantityInPantry(productId));
    } catch {
      setUsedInPantry(0);
    }
  }, [isValidId, productId]);

  useFocusEffect(
    useCallback(() => {
      loadUsedStock();
    }, [loadUsedStock]),
  );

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
    initialData: () => (isValidId ? findCachedProductById(productId) : undefined),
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
    return <ProductDetailSkeleton />;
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
  const remainingStock = Math.max(0, product.stock - usedInPantry);
  const isAddDisabled = remainingStock <= 0;

  const buttonLabel =
    product.stock <= 0
      ? 'Out of Stock'
      : remainingStock <= 0
        ? 'All Stock in Pantry'
        : 'Add to pantry';

  function handleAddToPantry(selected: Product) {
    router.push({
      pathname: '/pantry-form',
      params: {
        prefillName: selected.title,
        prefillImageUri: selected.thumbnail,
        prefillProductId: String(selected.id),
        prefillMaxStock: String(selected.stock),
      },
    });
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
            {usedInPantry > 0 ? ` (${usedInPantry} in pantry · ${remainingStock} left)` : ''}
          </Text>
        </View>

        <Text style={productDetailStyles.title}>{product.title}</Text>
        <Text style={productDetailStyles.price}>${product.price.toFixed(2)}</Text>

        <View>
          <Text style={productDetailStyles.sectionLabel}>Description</Text>
          <Text style={productDetailStyles.description}>{product.description}</Text>
        </View>

        <Pressable
          style={[
            commonStyles.primaryButton,
            productDetailStyles.addButton,
            isAddDisabled && commonStyles.primaryButtonDisabled,
          ]}
          disabled={isAddDisabled}
          onPress={() => handleAddToPantry(product)}
        >
          <Text style={commonStyles.primaryButtonText}>{buttonLabel}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
