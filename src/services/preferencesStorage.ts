import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SortOption } from '@/api/products';
import type { ThemeMode } from '@/theme';

const SORT_PREFERENCE_KEY = 'pantry_tracker_catalogue_sort';
const THEME_PREFERENCE_KEY = 'pantry_tracker_theme_mode';

export const DEFAULT_SORT_OPTION: SortOption = {
  sortBy: 'title',
  order: 'asc',
};

export function parseSortOption(raw: string | null): SortOption {
  if (!raw) {
    return DEFAULT_SORT_OPTION;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_SORT_OPTION;
    }

    const candidate = parsed as Partial<SortOption>;
    const validField = candidate.sortBy === 'title' || candidate.sortBy === 'price';
    const validOrder = candidate.order === 'asc' || candidate.order === 'desc';

    if (validField && validOrder && candidate.sortBy && candidate.order) {
      return { sortBy: candidate.sortBy, order: candidate.order };
    }
  } catch {
    return DEFAULT_SORT_OPTION;
  }

  return DEFAULT_SORT_OPTION;
}

export async function getSavedSortOption(): Promise<SortOption> {
  try {
    const raw = await AsyncStorage.getItem(SORT_PREFERENCE_KEY);
    return parseSortOption(raw);
  } catch {
    return DEFAULT_SORT_OPTION;
  }
}

export async function saveSortOption(option: SortOption): Promise<void> {
  try {
    await AsyncStorage.setItem(SORT_PREFERENCE_KEY, JSON.stringify(option));
  } catch (error) {
    console.warn('Failed to save sort preference:', error);
  }
}

export function parseThemeMode(raw: string | null): ThemeMode | null {
  if (raw === 'light' || raw === 'dark') {
    return raw;
  }
  return null;
}

export async function getSavedThemeMode(): Promise<ThemeMode | null> {
  try {
    const raw = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);
    return parseThemeMode(raw);
  } catch {
    return null;
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_PREFERENCE_KEY, mode);
  } catch (error) {
    console.warn('Failed to save theme preference:', error);
  }
}
