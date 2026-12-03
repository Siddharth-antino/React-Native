import { StyleSheet } from 'react-native';

import { spacing, type ThemeColors } from '@/theme';

export function createScannerStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background,
    },
    cameraSection: {
      flex: 1,
      backgroundColor: '#0f172a',
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    camera: {
      ...StyleSheet.absoluteFill,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'space-between',
      padding: spacing.md,
    },
    topActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    torchButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
    },
    torchButtonText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '600',
    },
    scanFrameWrapper: {
      alignItems: 'center',
      gap: spacing.sm,
    },
    scanFrame: {
      width: 240,
      height: 150,
      borderWidth: 2,
      borderColor: '#ffffff',
      borderRadius: 16,
      backgroundColor: 'rgba(255, 255, 255, 0.06)',
    },
    scanHint: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '600',
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    loadingOverlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      padding: spacing.lg,
    },
    loadingText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'center',
    },
    permissionCard: {
      width: '88%',
      maxWidth: 360,
      backgroundColor: 'rgba(30, 41, 59, 0.94)',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(148, 163, 184, 0.24)',
      padding: spacing.lg,
      alignItems: 'center',
      gap: spacing.md,
    },
    permissionIconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: 'rgba(22, 163, 74, 0.16)',
      borderWidth: 1,
      borderColor: 'rgba(74, 222, 128, 0.3)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    permissionIconCircleError: {
      backgroundColor: 'rgba(239, 68, 68, 0.16)',
      borderColor: 'rgba(248, 113, 113, 0.35)',
    },
    permissionTextGroup: {
      alignItems: 'center',
      gap: spacing.xs,
    },
    permissionTitle: {
      color: '#ffffff',
      fontSize: 19,
      fontWeight: '700',
      textAlign: 'center',
    },
    permissionMessage: {
      color: '#cbd5e1',
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20,
    },
    permissionBadge: {
      backgroundColor: 'rgba(15, 23, 42, 0.7)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    permissionBadgeText: {
      color: '#94a3b8',
      fontSize: 12,
      fontWeight: '500',
    },
    permissionButton: {
      width: '100%',
      paddingHorizontal: spacing.md,
    },
    bottomPanel: {
      backgroundColor: themeColors.card,
      borderTopWidth: 1,
      borderTopColor: themeColors.border,
      padding: spacing.md,
      gap: spacing.sm,
    },
    statusBanner: {
      backgroundColor: themeColors.dangerSurface,
      borderWidth: 1,
      borderColor: themeColors.dangerBorder,
      borderRadius: 10,
      padding: spacing.sm,
      gap: spacing.sm,
    },
    statusText: {
      color: themeColors.danger,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    statusActions: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    secondaryButton: {
      flex: 1,
      borderWidth: 1,
      borderColor: themeColors.border,
      backgroundColor: themeColors.background,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
    },
    secondaryButtonText: {
      color: themeColors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    manualRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      alignItems: 'center',
    },
    manualInput: {
      flex: 1,
    },
    lookupButton: {
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: themeColors.primary,
    },
    lookupButtonDisabled: {
      opacity: 0.5,
    },
    lookupButtonText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '600',
    },
    manualEntryLink: {
      alignItems: 'center',
      paddingVertical: spacing.xs,
    },
    manualEntryLinkText: {
      color: themeColors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
  });
}
