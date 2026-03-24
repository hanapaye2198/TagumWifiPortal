import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = 'tagum-city-wifi-portal';

function withPrefix(key: string) {
  return `${STORAGE_PREFIX}:${key}`;
}

export async function getStoredValue<T>(key: string): Promise<T | null> {
  const value = await AsyncStorage.getItem(withPrefix(key));
  if (!value) {
    return null;
  }

  return JSON.parse(value) as T;
}

export async function setStoredValue<T>(key: string, value: T) {
  await AsyncStorage.setItem(withPrefix(key), JSON.stringify(value));
}

export async function removeStoredValue(key: string) {
  await AsyncStorage.removeItem(withPrefix(key));
}
