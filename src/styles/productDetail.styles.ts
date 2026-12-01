import { StyleSheet } from 'react-native';

import { colors, spacing } from '@/theme';

export const productDetailStyles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  heroImage: {
    width: '100%',
    height: 280,
    backgroundColor: colors.card,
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.mutedText,
    textTransform: 'capitalize',
  },
  stockText: {
    fontSize: 13,
    color: colors.mutedText,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedText,
  },
  addButton: {
    marginTop: spacing.sm,
  },
});
