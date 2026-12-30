import * as SecureStore from 'expo-secure-store';

import { isRecord, isText } from '../domain/guards';

export type AdminKeys = { b2KeyId: string; b2Key: string; githubToken: string };

const KEY = 'mmlawbook.admin';

/** Keys live only in the device's encrypted storage. They are never logged or bundled. */
export async function loadAdminKeys(): Promise<AdminKeys | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value)) return null;
  const { b2KeyId, b2Key, githubToken } = value;
  return isText(b2KeyId) && isText(b2Key) && isText(githubToken) ? { b2KeyId, b2Key, githubToken } : null;
}

export const saveAdminKeys = (keys: AdminKeys): Promise<void> => SecureStore.setItemAsync(KEY, JSON.stringify(keys));
export const clearAdminKeys = (): Promise<void> => SecureStore.deleteItemAsync(KEY);
