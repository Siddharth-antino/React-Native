import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_SORT_OPTION,
  getSavedSortOption,
  getSavedThemeMode,
  parseSortOption,
  parseThemeMode,
  saveSortOption,
  saveThemeMode,
} from '@/services/preferencesStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('preferencesStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('parses valid sort option JSON cleanly', () => {
    expect(parseSortOption(JSON.stringify({ sortBy: 'price', order: 'desc' }))).toEqual({
      sortBy: 'price',
      order: 'desc',
    });
  });

  it('falls back to DEFAULT_SORT_OPTION on malformed or invalid payloads', () => {
    expect(parseSortOption(null)).toEqual(DEFAULT_SORT_OPTION);
    expect(parseSortOption('not-json')).toEqual(DEFAULT_SORT_OPTION);
    expect(parseSortOption(JSON.stringify('string-value'))).toEqual(DEFAULT_SORT_OPTION);
    expect(parseSortOption(JSON.stringify({ sortBy: 'rating', order: 'asc' }))).toEqual(
      DEFAULT_SORT_OPTION,
    );
    expect(parseSortOption(JSON.stringify({ sortBy: 'title', order: 'random' }))).toEqual(
      DEFAULT_SORT_OPTION,
    );
  });

  it('loads and saves sort preferences via AsyncStorage', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify({ sortBy: 'price', order: 'asc' }),
    );

    const loaded = await getSavedSortOption();
    expect(loaded).toEqual({ sortBy: 'price', order: 'asc' });

    await saveSortOption({ sortBy: 'title', order: 'desc' });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'pantry_tracker_catalogue_sort',
      JSON.stringify({ sortBy: 'title', order: 'desc' }),
    );
  });

  it('returns DEFAULT_SORT_OPTION when AsyncStorage rejects', async () => {
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('Storage unavailable'));
    await expect(getSavedSortOption()).resolves.toEqual(DEFAULT_SORT_OPTION);
  });

  it('parses, loads, and saves theme preference cleanly', async () => {
    expect(parseThemeMode('dark')).toBe('dark');
    expect(parseThemeMode('light')).toBe('light');
    expect(parseThemeMode('invalid')).toBeNull();
    expect(parseThemeMode(null)).toBeNull();

    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('dark');
    await expect(getSavedThemeMode()).resolves.toBe('dark');

    await saveThemeMode('light');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('pantry_tracker_theme_mode', 'light');
  });
});
