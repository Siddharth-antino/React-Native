import { StyleSheet } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  card: string;
  text: string;
  mutedText: string;
  primary: string;
  danger: string;
  dangerSurface: string;
  dangerBorder: string;
  border: string;
};

export const lightColors: ThemeColors = {
  background: '#f8fafc',
  card: '#ffffff',
  text: '#0f172a',
  mutedText: '#64748b',
  primary: '#16a34a',
  danger: '#dc2626',
  dangerSurface: '#fef2f2',
  dangerBorder: '#fecaca',
  border: '#cbd5e1',
};

export const darkColors: ThemeColors = {
  background: '#0f172a',
  card: '#1e293b',
  text: '#f8fafc',
  mutedText: '#94a3b8',
  primary: '#22c55e',
  danger: '#ef4444',
  dangerSurface: '#450a0a',
  dangerBorder: '#7f1d1d',
  border: '#334155',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
} as const;

export function createCommonStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    screen: {
      flex: 1,
      backgroundColor: themeColors.background,
      padding: spacing.md,
    },
    input: {
      backgroundColor: themeColors.card,
      borderWidth: 1,
      borderColor: themeColors.border,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: themeColors.text,
    },
    primaryButton: {
      backgroundColor: themeColors.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButtonDisabled: {
      opacity: 0.6,
    },
    primaryButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    errorText: {
      color: themeColors.danger,
      fontSize: 13,
      marginTop: spacing.xs,
    },
  });
}

export const colors = lightColors;
export const commonStyles = createCommonStyles(lightColors);
