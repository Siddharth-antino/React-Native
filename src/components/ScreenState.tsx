import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { createComponentStyles } from '@/styles/components.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

type ScreenStateProps = {
  variant: 'loading' | 'empty' | 'error';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
};

export function ScreenState({
  variant,
  title,
  message,
  actionLabel,
  onAction,
  actionDisabled = false,
}: ScreenStateProps) {
  const { colors, commonStyles } = useAppTheme();
  const componentStyles = useThemedStyles(createComponentStyles);

  return (
    <View style={componentStyles.stateContainer}>
      {variant === 'loading' ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <SymbolView
          name={
            variant === 'error'
              ? { ios: 'exclamationmark.triangle', android: 'error_outline', web: 'error_outline' }
              : { ios: 'tray', android: 'inbox', web: 'inbox' }
          }
          tintColor={variant === 'error' ? colors.danger : colors.mutedText}
          size={40}
        />
      )}

      <Text style={componentStyles.stateTitle}>{title}</Text>
      {message ? <Text style={componentStyles.stateMessage}>{message}</Text> : null}

      {actionLabel && onAction ? (
        <Pressable
          style={[
            commonStyles.primaryButton,
            componentStyles.stateButton,
            actionDisabled && commonStyles.primaryButtonDisabled,
          ]}
          onPress={onAction}
          disabled={actionDisabled}
        >
          <Text style={commonStyles.primaryButtonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
