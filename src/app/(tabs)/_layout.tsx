import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { signOutUser } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';
import { tabsStyles } from '@/styles/tabs.styles';
import { useAppTheme } from '@/theme/ThemeProvider';

export default function TabLayout() {
  const dispatch = useAppDispatch();
  const { isDark, colors, toggleTheme } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerRight: () => (
          <View style={tabsStyles.headerActions}>
            <Pressable
              style={tabsStyles.headerAction}
              accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onPress={toggleTheme}
            >
              <SymbolView
                name={{
                  ios: isDark ? 'sun.max.fill' : 'moon.fill',
                  android: isDark ? 'light_mode' : 'dark_mode',
                  web: isDark ? 'light_mode' : 'dark_mode',
                }}
                tintColor={colors.primary}
                size={21}
              />
            </Pressable>

            <Pressable
              style={tabsStyles.headerAction}
              accessibilityLabel="Sign out"
              onPress={() => void dispatch(signOutUser())}
            >
              <SymbolView
                name={{
                  ios: 'rectangle.portrait.and.arrow.right',
                  android: 'logout',
                  web: 'logout',
                }}
                tintColor={colors.danger}
                size={22}
              />
            </Pressable>
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Catalogue',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="pantry"
        options={{
          title: 'My Pantry',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'refrigerator', android: 'kitchen', web: 'kitchen' }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
    </Tabs>
  );
}
