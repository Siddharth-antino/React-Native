import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ScreenState } from '@/components/ScreenState';
import {
  createPantryItem,
  getPantryItemById,
  getProductQuantityInPantry,
  updatePantryItem,
} from '@/db/pantryRepository';
import type { PantryItem } from '@/db/schema';
import {
  cancelScheduledNotification,
  scheduleExpiryNotification,
} from '@/services/notifications';
import { findCachedProductById, findCachedProductByImage } from '@/services/productCache';
import { createPantryFormStyles } from '@/styles/pantryForm.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';
import {
  createPantryItemSchema,
  formatDateToIso,
  formatOffsetDate,
  getAvailableStockLimit,
  getTomorrowDate,
  type PantryFormValues,
  parseDateString,
  parseOptionalNonNegativeInt,
  parsePositiveQuantity,
} from '@/utils/pantryValidation';

const EXPIRY_SHORTCUT_DAYS = [3, 7, 14, 30];

function loadEditableItem(rawItemId?: string): {
  isEditing: boolean;
  item: PantryItem | null;
  error: string | null;
} {
  if (!rawItemId) {
    return { isEditing: false, item: null, error: null };
  }

  const parsedId = Number(rawItemId);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return { isEditing: true, item: null, error: 'Invalid pantry item ID.' };
  }

  try {
    const found = getPantryItemById(parsedId);
    if (!found) {
      return { isEditing: true, item: null, error: 'This pantry item no longer exists.' };
    }
    return { isEditing: true, item: found, error: null };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load item.';
    return { isEditing: true, item: null, error: message };
  }
}

export default function PantryFormScreen() {
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  const { isDark, colors, commonStyles } = useAppTheme();
  const pantryFormStyles = useThemedStyles(createPantryFormStyles);
  const { itemId, prefillName, prefillImageUri, prefillProductId, prefillMaxStock } =
    useLocalSearchParams<{
      itemId?: string;
      prefillName?: string;
      prefillImageUri?: string;
      prefillProductId?: string;
      prefillMaxStock?: string;
    }>();

  const { isEditing, item: existingItem, error: loadError } = useMemo(
    () => loadEditableItem(itemId),
    [itemId],
  );

  const stockContext = useMemo(() => {
    if (loadError) {
      return {
        productId: null as number | null,
        maxStock: null as number | null,
        usedByOtherItems: 0,
      };
    }

    const fallbackCached = existingItem
      ? existingItem.productId !== null
        ? findCachedProductById(existingItem.productId)
        : findCachedProductByImage(existingItem.imageUri)
      : undefined;

    const productId =
      existingItem?.productId ??
      fallbackCached?.id ??
      parseOptionalNonNegativeInt(prefillProductId);

    const maxStock =
      existingItem?.maxStock ??
      fallbackCached?.stock ??
      parseOptionalNonNegativeInt(prefillMaxStock);

    let usedByOtherItems = 0;
    if (productId !== null) {
      try {
        usedByOtherItems = getProductQuantityInPantry(productId, existingItem?.id);
      } catch {
        usedByOtherItems = 0;
      }
    }

    return { productId, maxStock, usedByOtherItems };
  }, [existingItem, loadError, prefillMaxStock, prefillProductId]);

  const maxAllowedQuantity = getAvailableStockLimit(
    stockContext.maxStock,
    stockContext.usedByOtherItems,
  );
  const isOutOfStock = maxAllowedQuantity !== null && maxAllowedQuantity < 1;

  const validationSchema = useMemo(
    () => createPantryItemSchema(maxAllowedQuantity),
    [maxAllowedQuantity],
  );

  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(
    existingItem?.imageUri ?? prefillImageUri ?? null,
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PantryFormValues>({
    resolver: zodResolver(validationSchema),
    mode: 'onChange',
    defaultValues: {
      name: existingItem?.name ?? prefillName ?? '',
      quantity: existingItem ? String(existingItem.quantity) : '1',
      expiryDate: existingItem?.expiryDate ?? formatOffsetDate(7),
    },
  });

  async function pickPhoto(source: 'gallery' | 'camera') {
    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          source === 'camera'
            ? 'Camera access is needed to take a pantry item photo.'
            : 'Photo library access is needed to select a pantry item photo.',
        );
        return;
      }

      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      if (!result.canceled && result.assets[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Could not select image.';
      Alert.alert('Image Selection Failed', message);
    }
  }

  async function onSubmit(data: PantryFormValues) {
    setSaveError(null);
    const quantity = parsePositiveQuantity(data.quantity);
    if (quantity === null) {
      setSaveError('Quantity must be at least 1.');
      return;
    }

    const cleanExpiryDate = data.expiryDate.trim();

    try {
      if (isEditing && existingItem) {
        updatePantryItem(existingItem.id, {
          name: data.name,
          quantity,
          expiryDate: cleanExpiryDate,
          imageUri: photoUri,
          productId: stockContext.productId,
          maxStock: stockContext.maxStock,
        });

        await cancelScheduledNotification(existingItem.notificationId);
        const nextNotificationId = await scheduleExpiryNotification({
          itemName: data.name,
          quantity,
          expiryDate: cleanExpiryDate,
        });
        updatePantryItem(existingItem.id, { notificationId: nextNotificationId });
      } else {
        const created = createPantryItem({
          name: data.name,
          quantity,
          expiryDate: cleanExpiryDate,
          imageUri: photoUri,
          productId: stockContext.productId,
          maxStock: stockContext.maxStock,
        });

        const notificationId = await scheduleExpiryNotification({
          itemName: data.name,
          quantity,
          expiryDate: cleanExpiryDate,
        });
        if (notificationId) {
          updatePantryItem(created.id, { notificationId });
        }
      }

      router.back();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Could not save pantry item.';
      setSaveError(message);
    }
  }

  if (loadError) {
    return (
      <ScreenState
        variant="error"
        title="Item not found"
        message={loadError}
        actionLabel="Go Back"
        onAction={() => router.back()}
      />
    );
  }

  const minimumDate = getTomorrowDate();

  function renderStockHint() {
    if (stockContext.maxStock === null || maxAllowedQuantity === null) {
      return null;
    }

    if (maxAllowedQuantity < 1) {
      return (
        <Text style={commonStyles.errorText}>
          No stock remaining (max stock limit: {stockContext.maxStock}).
        </Text>
      );
    }

    return (
      <Text style={pantryFormStyles.hint}>
        {stockContext.usedByOtherItems > 0
          ? `Max allowed here: ${maxAllowedQuantity} (${stockContext.usedByOtherItems} already in pantry of ${stockContext.maxStock} stock)`
          : `Available catalogue stock: ${stockContext.maxStock}`}
      </Text>
    );
  }

  return (
    <KeyboardAvoidingView
      style={commonStyles.flex1}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <Stack.Screen
        options={{
          title: isEditing ? 'Edit Pantry Item' : 'Add Pantry Item',
        }}
      />

      <ScrollView
        style={commonStyles.flex1}
        contentContainerStyle={pantryFormStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={pantryFormStyles.field}>
          <Text style={pantryFormStyles.label}>Item Photo (Optional)</Text>
          <View style={pantryFormStyles.photoCard}>
            {photoUri ? (
              <Image
                source={{ uri: photoUri }}
                style={pantryFormStyles.photoPreview}
                contentFit="cover"
              />
            ) : (
              <View style={pantryFormStyles.photoPlaceholder}>
                <SymbolView
                  name={{ ios: 'photo', android: 'image', web: 'image' }}
                  tintColor={colors.mutedText}
                  size={24}
                />
              </View>
            )}

            <View style={pantryFormStyles.photoActions}>
              <View style={pantryFormStyles.photoActionRow}>
                <Pressable
                  style={pantryFormStyles.photoButton}
                  onPress={() => void pickPhoto('gallery')}
                >
                  <SymbolView
                    name={{ ios: 'photo.on.rectangle', android: 'photo_library', web: 'photo_library' }}
                    tintColor={colors.primary}
                    size={15}
                  />
                  <Text style={pantryFormStyles.photoButtonText}>Gallery</Text>
                </Pressable>

                <Pressable
                  style={pantryFormStyles.photoButton}
                  onPress={() => void pickPhoto('camera')}
                >
                  <SymbolView
                    name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }}
                    tintColor={colors.primary}
                    size={15}
                  />
                  <Text style={pantryFormStyles.photoButtonText}>Camera</Text>
                </Pressable>

                {photoUri ? (
                  <Pressable
                    style={pantryFormStyles.photoRemoveButton}
                    onPress={() => setPhotoUri(null)}
                  >
                    <Text style={pantryFormStyles.photoRemoveText}>Remove</Text>
                  </Pressable>
                ) : null}
              </View>
              <Text style={pantryFormStyles.hint}>Attach a photo or keep the product thumbnail</Text>
            </View>
          </View>
        </View>

        <View style={pantryFormStyles.field}>
          <Text style={pantryFormStyles.label}>Item Name</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={commonStyles.input}
                placeholder="e.g. Organic Whole Milk"
                placeholderTextColor={colors.mutedText}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.name ? <Text style={commonStyles.errorText}>{errors.name.message}</Text> : null}
        </View>

        <View style={pantryFormStyles.field}>
          <Text style={pantryFormStyles.label}>Quantity</Text>
          <Controller
            control={control}
            name="quantity"
            render={({ field: { onChange, onBlur, value } }) => {
              const current = parsePositiveQuantity(value) ?? 1;
              const atMinLimit = current <= 1;
              const atStockLimit = maxAllowedQuantity !== null && current >= maxAllowedQuantity;

              return (
                <View style={pantryFormStyles.quantityRow}>
                  <Pressable
                    style={[
                      pantryFormStyles.stepperButton,
                      atMinLimit && pantryFormStyles.stepperButtonDisabled,
                    ]}
                    accessibilityLabel="Decrease quantity"
                    disabled={atMinLimit}
                    onPress={() => onChange(String(Math.max(1, current - 1)))}
                  >
                    <Text style={pantryFormStyles.stepperText}>-</Text>
                  </Pressable>

                  <TextInput
                    style={[commonStyles.input, pantryFormStyles.quantityInput]}
                    keyboardType="number-pad"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />

                  <Pressable
                    style={[
                      pantryFormStyles.stepperButton,
                      atStockLimit && pantryFormStyles.stepperButtonDisabled,
                    ]}
                    accessibilityLabel="Increase quantity"
                    disabled={atStockLimit}
                    onPress={() => {
                      const next =
                        maxAllowedQuantity !== null
                          ? Math.min(maxAllowedQuantity, current + 1)
                          : current + 1;
                      onChange(String(next));
                    }}
                  >
                    <Text style={pantryFormStyles.stepperText}>+</Text>
                  </Pressable>
                </View>
              );
            }}
          />
          {renderStockHint()}
          {errors.quantity ? (
            <Text style={commonStyles.errorText}>{errors.quantity.message}</Text>
          ) : null}
        </View>

        <View style={pantryFormStyles.field}>
          <Text style={pantryFormStyles.label}>Expiry Date</Text>
          <Controller
            control={control}
            name="expiryDate"
            render={({ field: { onChange, value } }) => {
              const selectedDate = parseDateString(value) ?? minimumDate;

              return (
                <>
                  <Pressable
                    style={[commonStyles.input, pantryFormStyles.dateButton]}
                    onPress={() => setShowDatePicker((prev) => !prev)}
                  >
                    <View style={pantryFormStyles.dateButtonLeft}>
                      <SymbolView
                        name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                        tintColor={colors.primary}
                        size={18}
                      />
                      <Text style={pantryFormStyles.dateButtonText}>{value}</Text>
                    </View>
                    <Text style={pantryFormStyles.dateButtonAction}>Pick Date</Text>
                  </Pressable>

                  {showDatePicker ? (
                    <DateTimePicker
                      value={selectedDate}
                      mode="date"
                      presentation="dialog"
                      minimumDate={minimumDate}
                      accentColor={colors.primary}
                      themeVariant={isDark ? 'dark' : 'light'}
                      onValueChange={(_event, nextDate) => {
                        setShowDatePicker(false);
                        onChange(formatDateToIso(nextDate));
                      }}
                      onDismiss={() => setShowDatePicker(false)}
                    />
                  ) : null}
                </>
              );
            }}
          />

          <View style={pantryFormStyles.presetRow}>
            {EXPIRY_SHORTCUT_DAYS.map((days) => (
              <Pressable
                key={days}
                style={pantryFormStyles.presetChip}
                onPress={() =>
                  setValue('expiryDate', formatOffsetDate(days), { shouldValidate: true })
                }
              >
                <Text style={pantryFormStyles.presetChipText}>+{days} days</Text>
              </Pressable>
            ))}
          </View>

          {errors.expiryDate ? (
            <Text style={commonStyles.errorText}>{errors.expiryDate.message}</Text>
          ) : null}
        </View>

        {saveError ? <Text style={pantryFormStyles.saveError}>{saveError}</Text> : null}

        <Pressable
          style={[
            commonStyles.primaryButton,
            pantryFormStyles.submitButton,
            (isSubmitting || isOutOfStock) && commonStyles.primaryButtonDisabled,
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting || isOutOfStock}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={commonStyles.primaryButtonText}>
              {isEditing ? 'Update Item' : 'Save to Pantry'}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
