import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import {
  fetchProductsPage,
  PAGE_LIMIT,
  type Product,
  type SortOption,
} from '@/api/products';
import { ScreenState } from '@/components/ScreenState';
import { CatalogueSkeleton } from '@/components/SkeletonLoaders';
import { useDebounce } from '@/hooks/useDebounce';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import {
  DEFAULT_SORT_OPTION,
  getSavedSortOption,
  saveSortOption,
} from '@/services/preferencesStorage';
import { createCatalogueStyles } from '@/styles/catalogue.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

const SORT_PRESETS: { label: string; option: SortOption }[] = [
  { label: 'Name A-Z', option: { sortBy: 'title', order: 'asc' } },
  { label: 'Name Z-A', option: { sortBy: 'title', order: 'desc' } },
  { label: 'Price Low-High', option: { sortBy: 'price', order: 'asc' } },
  { label: 'Price High-Low', option: { sortBy: 'price', order: 'desc' } },
];

export default function CatalogueScreen() {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const { colors } = useAppTheme();
  const catalogueStyles = useThemedStyles(createCatalogueStyles);

  const [searchText, setSearchText] = useState('');
  const debouncedSearch = useDebounce(searchText, 400);

  const [sortOption, setSortOption] = useState<SortOption>(DEFAULT_SORT_OPTION);
  const [isSortLoaded, setIsSortLoaded] = useState(false);

  useEffect(() => {
    async function loadSortPreference() {
      const saved = await getSavedSortOption();
      setSortOption(saved);
      setIsSortLoaded(true);
    }

    void loadSortPreference();
  }, []);

  function handleSelectSort(nextSort: SortOption) {
    setSortOption(nextSort);
    void saveSortOption(nextSort);
  }

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['products', debouncedSearch.trim(), sortOption.sortBy, sortOption.order],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      fetchProductsPage({
        skip: pageParam,
        limit: PAGE_LIMIT,
        search: debouncedSearch,
        sortBy: sortOption.sortBy,
        order: sortOption.order,
      }),
    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit;
      return nextSkip < lastPage.total ? nextSkip : undefined;
    },
    enabled: isSortLoaded,
  });

  const products = data?.pages.flatMap((page) => page.products) ?? [];

  function handleLoadMore() {
    if (isOffline || !hasNextPage || isFetchingNextPage) {
      return;
    }
    void fetchNextPage();
  }

  function renderProductCard({ item }: { item: Product }) {
    return (
      <Pressable
        style={catalogueStyles.card}
        onPress={() =>
          router.push({
            pathname: '/product/[id]',
            params: { id: String(item.id) },
          })
        }
      >
        <Image
          source={{ uri: item.thumbnail }}
          style={catalogueStyles.thumbnail}
          contentFit="cover"
        />
        <View style={catalogueStyles.cardBody}>
          <Text style={catalogueStyles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={catalogueStyles.cardCategory}>{item.category}</Text>
          <View style={catalogueStyles.cardFooter}>
            <Text style={catalogueStyles.cardPrice}>${item.price.toFixed(2)}</Text>
            <Text style={item.stock > 0 ? catalogueStyles.cardStock : catalogueStyles.cardOutOfStock}>
              {item.stock > 0 ? `Stock: ${item.stock}` : 'Out of stock'}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  function renderBody() {
    if (!isSortLoaded || isLoading) {
      return <CatalogueSkeleton />;
    }

    if (isError && products.length === 0) {
      return (
        <ScreenState
          variant="error"
          title="Could not load products"
          message={
            isOffline
              ? 'You are offline and this search is not cached yet. Connect to the internet and try again.'
              : error.message
          }
          actionLabel={isOffline ? 'Offline — Retry Disabled' : 'Try Again'}
          actionDisabled={isOffline}
          onAction={() => void refetch()}
        />
      );
    }

    if (products.length === 0) {
      return (
        <ScreenState
          variant="empty"
          title="No products found"
          message={
            debouncedSearch.trim().length > 0
              ? `No results matched "${debouncedSearch.trim()}".`
              : 'No products are available right now.'
          }
        />
      );
    }

    return (
      <FlashList
        data={products}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProductCard}
        contentContainerStyle={catalogueStyles.listContent}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshing={isRefetching}
        onRefresh={isOffline ? undefined : () => void refetch()}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={catalogueStyles.footerLoader}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : null
        }
      />
    );
  }

  return (
    <View style={catalogueStyles.container}>
      <View style={catalogueStyles.controls}>
        <View style={catalogueStyles.searchBox}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            tintColor={colors.mutedText}
            size={18}
          />
          <TextInput
            style={catalogueStyles.searchInput}
            placeholder="Search groceries & products..."
            placeholderTextColor={colors.mutedText}
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {searchText.length > 0 ? (
            <Pressable accessibilityLabel="Clear search" onPress={() => setSearchText('')}>
              <SymbolView
                name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' }}
                tintColor={colors.mutedText}
                size={18}
              />
            </Pressable>
          ) : null}
        </View>

        <View style={catalogueStyles.sortRow}>
          <SymbolView
            name={{ ios: 'arrow.up.arrow.down', android: 'swap_vert', web: 'swap_vert' }}
            tintColor={colors.mutedText}
            size={16}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={catalogueStyles.sortChips}
          >
            {SORT_PRESETS.map((preset) => {
              const isActive =
                preset.option.sortBy === sortOption.sortBy &&
                preset.option.order === sortOption.order;

              return (
                <Pressable
                  key={preset.label}
                  style={[catalogueStyles.sortChip, isActive && catalogueStyles.sortChipActive]}
                  onPress={() => handleSelectSort(preset.option)}
                >
                  <Text
                    style={[
                      catalogueStyles.sortChipText,
                      isActive && catalogueStyles.sortChipTextActive,
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {renderBody()}
    </View>
  );
}
