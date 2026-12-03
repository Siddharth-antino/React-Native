import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createPantryStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background,
    },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: themeColors.card,
      borderBottomWidth: 1,
      borderBottomColor: themeColors.border,
    },
    countText: {
      fontSize: 14,
      fontWeight: '600',
      color: themeColors.mutedText,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    scanButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      borderWidth: 1,
      borderColor: themeColors.primary,
      backgroundColor: themeColors.background,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    },
    scanButtonText: {
      color: themeColors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: themeColors.primary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
    },
    addButtonText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '600',
    },
    listContent: {
      padding: spacing.md,
    },
    cardWrapper: {
      position: 'relative',
      marginBottom: spacing.sm,
      borderRadius: 12,
      overflow: 'hidden',
    },
    deleteBackdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: themeColors.danger,
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'flex-end',
    },
    deleteActionButton: {
      width: 96,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    deleteBackdropText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColors.card,
      borderRadius: 12,
      padding: spacing.sm,
      borderWidth: 1,
      borderColor: themeColors.border,
      gap: spacing.md,
    },
    thumbnail: {
      width: 56,
      height: 56,
      borderRadius: 8,
      backgroundColor: themeColors.background,
    },
    placeholderIcon: {
      width: 56,
      height: 56,
      borderRadius: 8,
      backgroundColor: themeColors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardBody: {
      flex: 1,
      gap: 2,
    },
    itemName: {
      fontSize: 16,
      fontWeight: '700',
      color: themeColors.text,
    },
    metaText: {
      fontSize: 13,
      color: themeColors.mutedText,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    iconButton: {
      padding: spacing.sm,
      borderRadius: 8,
      backgroundColor: themeColors.background,
    },
  });
}
