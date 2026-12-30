import AsyncStorage from '@react-native-async-storage/async-storage';

import { emptyUserData } from '../domain/library';
import type { UserData } from '../domain/types';
import { parseUserData } from '../domain/userData';

const KEY = 'mmlawbook/user';

export async function loadUserData(): Promise<UserData> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw === null) return emptyUserData();
  const parsed = parseUserData(raw);
  if (parsed) return parsed;
  // Keep the unreadable copy so it is not lost when new data is saved.
  await AsyncStorage.setItem(`${KEY}/unreadable`, raw);
  return emptyUserData();
}

let queue: Promise<void> = Promise.resolve();

/** Writes run one after another so an older snapshot never lands last. */
export function saveUserData(data: UserData): Promise<void> {
  queue = queue.catch(() => undefined).then(() => AsyncStorage.setItem(KEY, JSON.stringify(data)));
  return queue;
}
