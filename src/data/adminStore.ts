import * as SecureStore from 'expo-secure-store';

const KEY = 'mmlawbook.github-token';

/** The token lives only in the device's encrypted storage. It is never logged or bundled. */
export const loadToken = (): Promise<string | null> => SecureStore.getItemAsync(KEY);
export const saveToken = (token: string): Promise<void> => SecureStore.setItemAsync(KEY, token);
export const clearToken = (): Promise<void> => SecureStore.deleteItemAsync(KEY);
