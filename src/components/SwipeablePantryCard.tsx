import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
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

const SWIPE_DELETE_THRESHOLD = -100;

type SwipeablePantryCardProps = {
  item: PantryItem;
  onEdit: (item: PantryItem) => void;
  onPressDeleteButton: (item: PantryItem) => void;
  onSwipeDelete: (item: PantryItem) => void;
};

export function SwipeablePantryCard({
  item,
  onEdit,
  onPressDeleteButton,
  onSwipeDelete,
}: SwipeablePantryCardProps) {
  const { colors } = useAppTheme();
  const pantryStyles = useThemedStyles(createPantryStyles);

  const translateX = useSharedValue(0);
  const rowOpacity = useSharedValue(1);
  const isDismissing = useSharedValue(false);

  useEffect(() => {
    translateX.set(0);
    rowOpacity.set(1);
    isDismissing.set(false);
  }, [item.id, isDismissing, rowOpacity, translateX]);

  const finishSwipeDelete = useCallback(() => {
    onSwipeDelete(item);
  }, [item, onSwipeDelete]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      if (isDismissing.get()) {
        return;
      }
      translateX.set(Math.min(0, event.translationX));
    })
    .onEnd((event) => {
      if (isDismissing.get()) {
        return;
      }

      const shouldDelete =
        event.translationX <= SWIPE_DELETE_THRESHOLD ||
        (event.velocityX < -650 && event.translationX < -40);

      if (shouldDelete) {
        isDismissing.set(true);
        translateX.set(withTiming(-320, { duration: 180 }));
        rowOpacity.set(
          withTiming(0, { duration: 220 }, (finished) => {
            if (finished) {
              scheduleOnRN(finishSwipeDelete);
            }
          }),
        );
        return;
      }

      translateX.set(withSpring(0));
    });

  const wrapperAnimatedStyle = useAnimatedStyle(() => ({
    opacity: rowOpacity.get(),
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  return (
    <Animated.View style={[pantryStyles.cardWrapper, wrapperAnimatedStyle]}>
      <View style={pantryStyles.deleteBackdrop}>
        <SymbolView
          name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
          tintColor="#ffffff"
          size={18}
        />
        <Text style={pantryStyles.deleteBackdropText}>Delete</Text>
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
              onPress={() => onEdit(item)}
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
              onPress={() => onPressDeleteButton(item)}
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
