import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { getSavedThemeMode, saveThemeMode } from '@/services/preferencesStorage';
import {
  createCommonStyles,
  darkColors,
  lightColors,
  type ThemeColors,
  type ThemeMode,
} from '@/theme';

type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  isThemeReady: boolean;
  colors: ThemeColors;
  commonStyles: ReturnType<typeof createCommonStyles>;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [savedMode, setSavedMode] = useState<ThemeMode | null>(null);
  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    async function loadTheme() {
      try {
        const stored = await getSavedThemeMode();
        if (stored) {
          setSavedMode(stored);
        }
      } finally {
        setIsThemeReady(true);
      }
    }

    void loadTheme();
  }, []);

  useEffect(() => {
    if (savedMode && typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(savedMode);
    }
  }, [savedMode]);

  const mode: ThemeMode = savedMode ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const isDark = mode === 'dark';

  const toggleTheme = useCallback(() => {
    const nextMode: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    setSavedMode(nextMode);
    void saveThemeMode(nextMode);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(() => {
    const activeColors = isDark ? darkColors : lightColors;
    return {
      mode,
      isDark,
      isThemeReady,
      colors: activeColors,
      commonStyles: createCommonStyles(activeColors),
      toggleTheme,
    };
  }, [isDark, isThemeReady, mode, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used inside ThemeProvider');
  }
  return context;
}

export function useThemedStyles<T>(createStyles: (themeColors: ThemeColors) => T): T {
  const { colors } = useAppTheme();
  return useMemo(() => createStyles(colors), [colors, createStyles]);
}
