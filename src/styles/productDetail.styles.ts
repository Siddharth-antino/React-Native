import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createProductDetailStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    scrollContent: {
      paddingBottom: spacing.lg,
    },
    heroImage: {
      width: '100%',
      height: 280,
      backgroundColor: themeColors.card,
    },
    content: {
      padding: spacing.md,
      gap: spacing.md,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    badge: {
      backgroundColor: themeColors.card,
      borderWidth: 1,
      borderColor: themeColors.border,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: themeColors.mutedText,
      textTransform: 'capitalize',
    },
    stockText: {
      fontSize: 13,
      color: themeColors.mutedText,
      fontWeight: '500',
      flexShrink: 1,
      textAlign: 'right',
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: themeColors.text,
    },
    price: {
      fontSize: 22,
      fontWeight: '700',
      color: themeColors.primary,
    },
    sectionLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: themeColors.text,
    },
    description: {
      fontSize: 15,
      lineHeight: 22,
      color: themeColors.mutedText,
    },
    addButton: {
      marginTop: spacing.sm,
    },
  });
}
