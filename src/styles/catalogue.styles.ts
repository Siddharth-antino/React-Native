import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createCatalogueStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background,
    },
    controls: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      gap: spacing.sm,
      backgroundColor: themeColors.card,
      borderBottomWidth: 1,
      borderBottomColor: themeColors.border,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColors.background,
      borderWidth: 1,
      borderColor: themeColors.border,
      borderRadius: 10,
      paddingHorizontal: spacing.sm,
      gap: spacing.sm,
    },
    searchInput: {
      flex: 1,
      paddingVertical: 10,
      fontSize: 15,
      color: themeColors.text,
    },
    sortRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    sortChips: {
      flexDirection: 'row',
      gap: spacing.xs,
      paddingVertical: 2,
    },
    sortChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: themeColors.border,
      backgroundColor: themeColors.background,
    },
    sortChipActive: {
      backgroundColor: themeColors.primary,
      borderColor: themeColors.primary,
    },
    sortChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: themeColors.text,
    },
    sortChipTextActive: {
      color: '#ffffff',
    },
    listContent: {
      padding: spacing.md,
    },
    card: {
      flexDirection: 'row',
      backgroundColor: themeColors.card,
      borderRadius: 12,
      padding: spacing.sm,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: themeColors.border,
      gap: spacing.md,
      alignItems: 'center',
    },
    thumbnail: {
      width: 72,
      height: 72,
      borderRadius: 8,
      backgroundColor: themeColors.background,
    },
    cardBody: {
      flex: 1,
      gap: spacing.xs,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: themeColors.text,
    },
    cardCategory: {
      fontSize: 12,
      color: themeColors.mutedText,
      textTransform: 'capitalize',
    },
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    cardPrice: {
      fontSize: 15,
      fontWeight: '700',
      color: themeColors.primary,
    },
    cardStock: {
      fontSize: 12,
      fontWeight: '600',
      color: themeColors.mutedText,
    },
    cardOutOfStock: {
      fontSize: 12,
      fontWeight: '700',
      color: themeColors.danger,
    },
    footerLoader: {
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
  });
}
