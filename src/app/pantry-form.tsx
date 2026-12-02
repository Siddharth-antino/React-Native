import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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
  updatePantryItem,
} from '@/db/pantryRepository';
import type { PantryItem } from '@/db/schema';
import { pantryFormStyles } from '@/styles/pantryForm.styles';
import { colors, commonStyles } from '@/theme';
import {
  formatOffsetDate,
  type PantryFormValues,
  pantryItemSchema,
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
  const { itemId, prefillName, prefillImageUri } = useLocalSearchParams<{
    itemId?: string;
    prefillName?: string;
    prefillImageUri?: string;
  }>();

  const { isEditing, item: existingItem, error: loadError } = useMemo(
    () => loadEditableItem(itemId),
    [itemId],
  );

  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PantryFormValues>({
    resolver: zodResolver(pantryItemSchema),
    defaultValues: {
      name: existingItem?.name ?? prefillName ?? '',
      quantity: existingItem ? String(existingItem.quantity) : '1',
      expiryDate: existingItem?.expiryDate ?? formatOffsetDate(7),
    },
  });

  function onSubmit(data: PantryFormValues) {
    setSaveError(null);
    const quantity = parsePositiveQuantity(data.quantity);
    if (quantity === null) {
      setSaveError('Quantity must be at least 1.');
      return;
    }

    try {
      if (isEditing && existingItem) {
        updatePantryItem(existingItem.id, {
          name: data.name,
          quantity,
          expiryDate: data.expiryDate.trim(),
        });
      } else {
        createPantryItem({
          name: data.name,
          quantity,
          expiryDate: data.expiryDate.trim(),
          imageUri: prefillImageUri ?? null,
        });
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

  return (
    <KeyboardAvoidingView
      style={commonStyles.flex1}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
              return (
                <View style={pantryFormStyles.quantityRow}>
                  <Pressable
                    style={pantryFormStyles.stepperButton}
                    accessibilityLabel="Decrease quantity"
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
                    style={pantryFormStyles.stepperButton}
                    accessibilityLabel="Increase quantity"
                    onPress={() => onChange(String(current + 1))}
                  >
                    <Text style={pantryFormStyles.stepperText}>+</Text>
                  </Pressable>
                </View>
              );
            }}
          />
          {errors.quantity ? (
            <Text style={commonStyles.errorText}>{errors.quantity.message}</Text>
          ) : null}
        </View>

        <View style={pantryFormStyles.field}>
          <Text style={pantryFormStyles.label}>Expiry Date (YYYY-MM-DD)</Text>
          <Controller
            control={control}
            name="expiryDate"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={commonStyles.input}
                placeholder="2026-12-31"
                placeholderTextColor={colors.mutedText}
                autoCapitalize="none"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          <Text style={pantryFormStyles.hint}>Must be a future date (e.g. 2026-12-25)</Text>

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
            isSubmitting && commonStyles.primaryButtonDisabled,
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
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
