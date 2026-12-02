import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { ScreenState } from '@/components/ScreenState';
import { deletePantryItem, getAllPantryItems } from '@/db/pantryRepository';
import type { PantryItem } from '@/db/schema';
import { pantryStyles } from '@/styles/pantry.styles';
import { colors } from '@/theme';

export default function MyPantryScreen() {
  const router = useRouter();
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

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
      loadItems();
    }, [loadItems]),
  );

  function handleDelete(item: PantryItem) {
    Alert.alert('Delete Item', `Remove "${item.name}" from your pantry?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          try {
            deletePantryItem(item.id);
            loadItems();
          } catch (error: unknown) {
            const message =
              error instanceof Error ? error.message : 'Could not delete pantry item.';
            Alert.alert('Delete Failed', message);
          }
        },
      },
    ]);
  }

  function renderPantryCard({ item }: { item: PantryItem }) {
    return (
      <View style={pantryStyles.card}>
        {item.imageUri ? (
          <Image
            source={{ uri: item.imageUri }}
            style={pantryStyles.thumbnail}
            contentFit="cover"
          />
        ) : (
          <View style={pantryStyles.placeholderIcon}>
            <SymbolView
              name={{ ios: 'refrigerator', android: 'kitchen', web: 'kitchen' }}
              tintColor={colors.mutedText}
              size={24}
            />
          </View>
        )}

        <View style={pantryStyles.cardBody}>
          <Text style={pantryStyles.itemName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={pantryStyles.metaText}>Qty: {item.quantity}</Text>
          <Text style={pantryStyles.metaText}>Expires: {item.expiryDate}</Text>
        </View>

        <View style={pantryStyles.actions}>
          <Pressable
            style={pantryStyles.iconButton}
            accessibilityLabel={`Edit ${item.name}`}
            onPress={() =>
              router.push({
                pathname: '/pantry-form',
                params: { itemId: String(item.id) },
              })
            }
          >
            <SymbolView
              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              tintColor={colors.primary}
              size={18}
            />
          </Pressable>

          <Pressable
            style={pantryStyles.iconButton}
            accessibilityLabel={`Delete ${item.name}`}
            onPress={() => handleDelete(item)}
          >
            <SymbolView
              name={{ ios: 'trash', android: 'delete', web: 'delete' }}
              tintColor={colors.danger}
              size={18}
            />
          </Pressable>
        </View>
      </View>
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
          keyExtractor={(item) => String(item.id)}
          renderItem={renderPantryCard}
          contentContainerStyle={pantryStyles.listContent}
        />
      )}
    </View>
  );
}
