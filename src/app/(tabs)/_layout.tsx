import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable } from 'react-native';

import { signOutUser } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';
import { tabsStyles } from '@/styles/tabs.styles';
import { colors } from '@/theme';

export default function TabLayout() {
  const dispatch = useAppDispatch();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedText,
        headerRight: () => (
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
