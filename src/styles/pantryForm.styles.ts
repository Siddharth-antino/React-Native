import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createPantryFormStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    scrollContent: {
      padding: spacing.md,
      gap: spacing.md,
      paddingBottom: spacing.lg,
    },
    field: {
      gap: spacing.xs,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: themeColors.text,
    },
    hint: {
      fontSize: 12,
      color: themeColors.mutedText,
    },
    photoCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: themeColors.card,
      borderWidth: 1,
      borderColor: themeColors.border,
      borderRadius: 12,
      padding: spacing.sm,
    },
    photoPreview: {
      width: 72,
      height: 72,
      borderRadius: 10,
      backgroundColor: themeColors.background,
    },
    photoPlaceholder: {
      width: 72,
      height: 72,
      borderRadius: 10,
      backgroundColor: themeColors.background,
      borderWidth: 1,
      borderColor: themeColors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    photoActions: {
      flex: 1,
      gap: spacing.xs,
    },
    photoActionRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    photoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: themeColors.border,
      backgroundColor: themeColors.background,
    },
    photoButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: themeColors.text,
    },
    photoRemoveButton: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: themeColors.dangerSurface,
      borderWidth: 1,
      borderColor: themeColors.dangerBorder,
    },
    photoRemoveText: {
      fontSize: 12,
      fontWeight: '600',
      color: themeColors.danger,
    },
    quantityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    quantityInput: {
      flex: 1,
      textAlign: 'center',
    },
    stepperButton: {
      width: 46,
      height: 46,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: themeColors.border,
      backgroundColor: themeColors.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepperButtonDisabled: {
      opacity: 0.4,
    },
    stepperText: {
      fontSize: 20,
      fontWeight: '700',
      color: themeColors.text,
    },
    presetRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      marginTop: spacing.xs,
    },
    presetChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: themeColors.border,
      backgroundColor: themeColors.card,
    },
    presetChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: themeColors.primary,
    },
    dateButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dateButtonLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dateButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: themeColors.text,
    },
    dateButtonAction: {
      fontSize: 13,
      fontWeight: '600',
      color: themeColors.primary,
    },
    saveError: {
      color: themeColors.danger,
      fontSize: 14,
      fontWeight: '500',
      textAlign: 'center',
    },
    submitButton: {
      marginTop: spacing.sm,
    },
  });
}
