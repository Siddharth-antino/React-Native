function requireEnv(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  dummyJsonBaseUrl: requireEnv(
    process.env.EXPO_PUBLIC_DUMMYJSON_API_URL,
    'EXPO_PUBLIC_DUMMYJSON_API_URL',
  ),
  openFoodFactsBaseUrl: requireEnv(
    process.env.EXPO_PUBLIC_OPEN_FOOD_FACTS_API_URL,
    'EXPO_PUBLIC_OPEN_FOOD_FACTS_API_URL',
  ),
} as const;
