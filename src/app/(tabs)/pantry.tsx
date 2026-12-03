import { FlashList } from '@shopify/flash-list';
import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { ScreenState } from '@/components/ScreenState';
import { SwipeablePantryCard } from '@/components/SwipeablePantryCard';
import { deletePantryItem, getAllPantryItems } from '@/db/pantryRepository';
import type { PantryItem } from '@/db/schema';
import { cancelScheduledNotification } from '@/services/notifications';
import { createPantryStyles } from '@/styles/pantry.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

export default function MyPantryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const pantryStyles = useThemedStyles(createPantryStyles);
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openSwipeItemId, setOpenSwipeItemId] = useState<number | null>(null);

  const loadItems = useCallback(() => {
    try {
      setLoadError(null);
      const rows = getAllPantryItems();
      setItems(rows);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load pantry items.';
      setLoadError(message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setOpenSwipeItemId(null);
      loadItems();
    }, [loadItems]),
  );

  const performDelete = useCallback(
    (item: PantryItem) => {
      try {
        deletePantryItem(item.id);
        void cancelScheduledNotification(item.notificationId);
        setOpenSwipeItemId((current) => (current === item.id ? null : current));
        loadItems();
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Could not delete pantry item.';
        Alert.alert('Delete Failed', message);
        loadItems();
      }
    },
    [loadItems],
  );

  function handleEdit(item: PantryItem) {
    setOpenSwipeItemId(null);
    router.push({
      pathname: '/pantry-form',
      params: { itemId: String(item.id) },
    });
  }

  function renderPantryCard({ item }: { item: PantryItem }) {
    return (
      <SwipeablePantryCard
        item={item}
        isSwipeOpen={openSwipeItemId === item.id}
        onSwipeOpenChange={(open) =>
          setOpenSwipeItemId((current) =>
            open ? item.id : current === item.id ? null : current,
          )
        }
        onEdit={handleEdit}
        onDeleteConfirmed={performDelete}
      />
    );
  }

  if (loadError) {
    return (
      <ScreenState
        variant="error"
        title="Could not load My Pantry"
        message={loadError}
        actionLabel="Try Again"
        onAction={loadItems}
      />
    );
  }

  return (
    <View style={pantryStyles.container}>
      <View style={pantryStyles.headerBar}>
        <Text style={pantryStyles.countText}>
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </Text>

        <View style={pantryStyles.headerActions}>
          <Pressable
            style={pantryStyles.scanButton}
            onPress={() => router.push('/scanner')}
          >
            <SymbolView
              name={{ ios: 'barcode.viewfinder', android: 'qr_code_scanner', web: 'qr_code_scanner' }}
              tintColor={colors.primary}
              size={16}
            />
            <Text style={pantryStyles.scanButtonText}>Scan</Text>
          </Pressable>

          <Pressable
            style={pantryStyles.addButton}
            onPress={() => router.push('/pantry-form')}
          >
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              tintColor="#ffffff"
              size={16}
            />
            <Text style={pantryStyles.addButtonText}>Add Item</Text>
          </Pressable>
        </View>
      </View>

      {items.length === 0 ? (
        <ScreenState
          variant="empty"
          title="Your pantry is empty"
          message="Add items manually or from the Catalogue to track expiry dates."
          actionLabel="Add First Item"
          onAction={() => router.push('/pantry-form')}
        />
      ) : (
        <FlashList
          data={items}
          extraData={openSwipeItemId}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderPantryCard}
          contentContainerStyle={pantryStyles.listContent}
        />
      )}
    </View>
  );
}
