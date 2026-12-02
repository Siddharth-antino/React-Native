import { zodResolver } from '@hookform/resolvers/zod';
import { SymbolView } from 'expo-symbols';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { clearAuthError, signInUser, TEST_USER } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createLoginStyles } from '@/styles/login.styles';
import { useAppTheme, useThemedStyles } from '@/theme/ThemeProvider';

const loginSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { isSubmitting, error: authError } = useAppSelector((state) => state.auth);
  const { isDark, colors, commonStyles, toggleTheme } = useAppTheme();
  const loginStyles = useThemedStyles(createLoginStyles);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(data: LoginFormValues) {
    await dispatch(signInUser(data));
  }

  function fillTestUser() {
    setValue('email', TEST_USER.email, { shouldValidate: true });
    setValue('password', TEST_USER.password, { shouldValidate: true });
    dispatch(clearAuthError());
  }

  return (
    <SafeAreaView style={commonStyles.screen}>
      <View style={loginStyles.topBar}>
        <Pressable style={loginStyles.themeButton} onPress={toggleTheme}>
          <SymbolView
            name={{
              ios: isDark ? 'sun.max.fill' : 'moon.fill',
              android: isDark ? 'light_mode' : 'dark_mode',
              web: isDark ? 'light_mode' : 'dark_mode',
            }}
            tintColor={colors.primary}
            size={16}
          />
          <Text style={loginStyles.themeButtonText}>{isDark ? 'Light' : 'Dark'}</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={loginStyles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={loginStyles.header}>
          <Text style={loginStyles.title}>Pantry Tracker</Text>
          <Text style={loginStyles.subtitle}>Sign in to manage your groceries</Text>
        </View>

        <View style={loginStyles.form}>
          <View>
            <Text style={loginStyles.label}>Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={commonStyles.input}
                  placeholder={TEST_USER.email}
                  placeholderTextColor={colors.mutedText}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  onBlur={onBlur}
                  onChangeText={(text) => {
                    if (authError) {
                      dispatch(clearAuthError());
                    }
                    onChange(text);
                  }}
                  value={value}
                />
              )}
            />
            {errors.email ? <Text style={commonStyles.errorText}>{errors.email.message}</Text> : null}
          </View>

          <View>
            <Text style={loginStyles.label}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={commonStyles.input}
                  placeholder="Enter password"
                  placeholderTextColor={colors.mutedText}
                  secureTextEntry
                  autoCapitalize="none"
                  onBlur={onBlur}
                  onChangeText={(text) => {
                    if (authError) {
                      dispatch(clearAuthError());
                    }
                    onChange(text);
                  }}
                  value={value}
                />
              )}
            />
            {errors.password ? (
              <Text style={commonStyles.errorText}>{errors.password.message}</Text>
            ) : null}
          </View>

          {authError ? <Text style={loginStyles.authError}>{authError}</Text> : null}

          <Pressable
            style={[commonStyles.primaryButton, isSubmitting && commonStyles.primaryButtonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={commonStyles.primaryButtonText}>Sign In</Text>
            )}
          </Pressable>

          <Pressable style={loginStyles.demoButton} onPress={fillTestUser}>
            <Text style={loginStyles.demoButtonText}>Use Test User ({TEST_USER.email})</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
