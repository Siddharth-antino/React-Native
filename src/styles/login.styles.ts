import { StyleSheet } from 'react-native';

import { colors, spacing } from '@/theme';

export const loginStyles = StyleSheet.create({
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
    color: colors.text,
  },
  subtitle: {
    fontSize: 15,
    color: colors.mutedText,
  },
  form: {
    gap: spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  authError: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  demoButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  demoButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
