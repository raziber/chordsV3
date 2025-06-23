import AsyncStorage from "@react-native-async-storage/async-storage";

export interface CacheItem<T> {
  value: T;
  expiry: number | null;
}

/**
 * Save a value to AsyncStorage with optional time to live (ms).
 */
export const setItem = async <T>(key: string, value: T, ttl?: number): Promise<void> => {
  const item: CacheItem<T> = {
    value,
    expiry: ttl ? Date.now() + ttl : null,
  };
  await AsyncStorage.setItem(key, JSON.stringify(item));
};

/**
 * Retrieve a cached value. Returns null if not found or expired.
 */
export const getItem = async <T>(key: string): Promise<T | null> => {
  const json = await AsyncStorage.getItem(key);
  if (!json) return null;
  try {
    const item: CacheItem<T> = JSON.parse(json);
    if (item.expiry && Date.now() > item.expiry) {
      await AsyncStorage.removeItem(key);
      return null;
    }
    return item.value;
  } catch {
    return null;
  }
};

/**
 * Remove a cached item.
 */
export const removeItem = async (key: string): Promise<void> => {
  await AsyncStorage.removeItem(key);
};

/**
 * Clear all cached items.
 */
export const clear = async (): Promise<void> => {
  await AsyncStorage.clear();
};

export default {
  setItem,
  getItem,
  removeItem,
  clear,
};
