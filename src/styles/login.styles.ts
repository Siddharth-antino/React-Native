import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createLoginStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    topBar: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    themeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: themeColors.border,
      backgroundColor: themeColors.card,
    },
    themeButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: themeColors.text,
    },
    container: {
      flex: 1,
      justifyContent: 'center',
      gap: spacing.lg,
    },
    header: {
      gap: spacing.xs,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: themeColors.text,
    },
    subtitle: {
      fontSize: 15,
      color: themeColors.mutedText,
    },
    form: {
      gap: spacing.md,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: themeColors.text,
      marginBottom: spacing.xs,
    },
    authError: {
      color: themeColors.danger,
      fontSize: 14,
      fontWeight: '500',
      textAlign: 'center',
    },
    demoButton: {
      alignItems: 'center',
      paddingVertical: spacing.sm,
    },
    demoButtonText: {
      color: themeColors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
  });
}
