import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createComponentStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    offlineSafeArea: {
      backgroundColor: themeColors.danger,
    },
    offlineBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    offlineText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '600',
    },
    stateContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
      gap: spacing.sm,
    },
    stateTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: themeColors.text,
      textAlign: 'center',
      marginTop: spacing.xs,
    },
    stateMessage: {
      fontSize: 14,
      color: themeColors.mutedText,
      textAlign: 'center',
      lineHeight: 20,
    },
    stateButton: {
      marginTop: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    skeletonList: {
      padding: spacing.md,
      gap: spacing.sm,
    },
    skeletonCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColors.card,
      borderRadius: 12,
      padding: spacing.sm,
      borderWidth: 1,
      borderColor: themeColors.border,
      gap: spacing.md,
    },
    skeletonThumb: {
      width: 72,
      height: 72,
      borderRadius: 8,
      backgroundColor: themeColors.border,
    },
    skeletonBody: {
      flex: 1,
      gap: spacing.sm,
    },
    skeletonLineWide: {
      height: 14,
      width: '80%',
      borderRadius: 6,
      backgroundColor: themeColors.border,
    },
    skeletonLineMedium: {
      height: 12,
      width: '45%',
      borderRadius: 6,
      backgroundColor: themeColors.border,
    },
    skeletonLineShort: {
      height: 14,
      width: '30%',
      borderRadius: 6,
      backgroundColor: themeColors.border,
    },
    skeletonDetailContainer: {
      flex: 1,
      backgroundColor: themeColors.background,
    },
    skeletonHero: {
      width: '100%',
      height: 280,
      backgroundColor: themeColors.border,
    },
    skeletonDetailContent: {
      padding: spacing.md,
      gap: spacing.md,
    },
    skeletonDetailTitle: {
      height: 24,
      width: '72%',
      borderRadius: 8,
      backgroundColor: themeColors.border,
    },
    skeletonDetailPrice: {
      height: 22,
      width: '28%',
      borderRadius: 8,
      backgroundColor: themeColors.border,
    },
    skeletonDetailBlock: {
      height: 72,
      width: '100%',
      borderRadius: 10,
      backgroundColor: themeColors.border,
    },
  });
}
