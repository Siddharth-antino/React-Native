import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { PantryItem } from '@/db/schema';
import { createPantryStyles } from '@/styles/pantry.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

const DELETE_ACTION_WIDTH = 96;
const SWIPE_OPEN_THRESHOLD = -48;
const MAX_SWIPE_OFFSET = -132;

type SwipeablePantryCardProps = {
  item: PantryItem;
  isSwipeOpen: boolean;
  onSwipeOpenChange: (open: boolean) => void;
  onEdit: (item: PantryItem) => void;
  onDeleteConfirmed: (item: PantryItem) => void;
};

export function SwipeablePantryCard({
  item,
  isSwipeOpen,
  onSwipeOpenChange,
  onEdit,
  onDeleteConfirmed,
}: SwipeablePantryCardProps) {
  const { colors } = useAppTheme();
  const pantryStyles = useThemedStyles(createPantryStyles);

  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);
  const rowOpacity = useSharedValue(1);
  const isDismissing = useSharedValue(false);

  useEffect(() => {
    translateX.set(0);
    startX.set(0);
    rowOpacity.set(1);
    isDismissing.set(false);
  }, [item.id, isDismissing, rowOpacity, startX, translateX]);

  useEffect(() => {
    if (!isSwipeOpen && !isDismissing.get()) {
      translateX.set(withSpring(0));
    }
  }, [isDismissing, isSwipeOpen, translateX]);

  const finishDelete = useCallback(() => {
    onDeleteConfirmed(item);
  }, [item, onDeleteConfirmed]);

  const closeCard = useCallback(() => {
    onSwipeOpenChange(false);
    translateX.set(withSpring(0));
  }, [onSwipeOpenChange, translateX]);

  const promptDelete = useCallback(() => {
    if (isDismissing.get()) {
      return;
    }

    Alert.alert('Delete Item', `Remove "${item.name}" from your pantry?`, [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: closeCard,
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          isDismissing.set(true);
          onSwipeOpenChange(false);
          translateX.set(withTiming(-320, { duration: 180 }));
          rowOpacity.set(
            withTiming(0, { duration: 220 }, (finished) => {
              if (finished) {
                scheduleOnRN(finishDelete);
              }
            }),
          );
        },
      },
    ]);
  }, [
    closeCard,
    finishDelete,
    isDismissing,
    item.name,
    onSwipeOpenChange,
    rowOpacity,
    translateX,
  ]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onStart(() => {
      startX.set(translateX.get());
    })
    .onUpdate((event) => {
      if (isDismissing.get()) {
        return;
      }
      const nextX = startX.get() + event.translationX;
      translateX.set(Math.min(0, Math.max(MAX_SWIPE_OFFSET, nextX)));
    })
    .onEnd((event) => {
      if (isDismissing.get()) {
        return;
      }

      const finalX = startX.get() + event.translationX;
      const shouldOpen =
        (finalX <= SWIPE_OPEN_THRESHOLD || event.velocityX < -400) &&
        event.velocityX <= 400;

      if (shouldOpen) {
        translateX.set(withSpring(-DELETE_ACTION_WIDTH));
        scheduleOnRN(onSwipeOpenChange, true);
        return;
      }

      translateX.set(withSpring(0));
      scheduleOnRN(onSwipeOpenChange, false);
    });

  const wrapperAnimatedStyle = useAnimatedStyle(() => ({
    opacity: rowOpacity.get(),
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  return (
    <Animated.View style={[pantryStyles.cardWrapper, wrapperAnimatedStyle]}>
      <View
        style={pantryStyles.deleteBackdrop}
        pointerEvents={isSwipeOpen ? 'auto' : 'none'}
      >
        <Pressable
          style={pantryStyles.deleteActionButton}
          accessibilityRole="button"
          accessibilityLabel={`Confirm delete ${item.name}`}
          onPress={promptDelete}
        >
          <SymbolView
            name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
            tintColor="#ffffff"
            size={20}
          />
          <Text style={pantryStyles.deleteBackdropText}>Delete</Text>
        </Pressable>
      </View>

      <GestureDetector gesture={panGesture}>
        <Animated.View style={[pantryStyles.card, cardAnimatedStyle]}>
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
            <Text style={pantryStyles.metaText}>
              {item.maxStock !== null ? `Qty: ${item.quantity} / ${item.maxStock}` : `Qty: ${item.quantity}`}
            </Text>
            <Text style={pantryStyles.metaText}>Expires: {item.expiryDate}</Text>
          </View>

          <View style={pantryStyles.actions}>
            <Pressable
              style={pantryStyles.iconButton}
              accessibilityLabel={`Edit ${item.name}`}
              onPress={() => {
                onSwipeOpenChange(false);
                onEdit(item);
              }}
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
              onPress={promptDelete}
            >
              <SymbolView
                name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                tintColor={colors.danger}
                size={18}
              />
            </Pressable>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
