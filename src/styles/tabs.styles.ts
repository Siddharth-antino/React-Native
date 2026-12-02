import { StyleSheet } from 'react-native';

import { spacing } from '@/theme';

export const tabsStyles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.sm,
    gap: spacing.xs,
  },
  headerAction: {
    padding: spacing.xs,
  },
});
