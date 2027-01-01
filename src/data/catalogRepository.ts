import AsyncStorage from '@react-native-async-storage/async-storage';

import bundled from '../../content/catalog.json';
import { parseCatalog } from '../domain/catalog';
import { AppError } from '../domain/errors';
import type { Catalog } from '../domain/types';
import { loadToken } from './adminStore';
import { CATALOG_API_URL, CATALOG_URL } from './config';
import { authHeaders } from './remote';

const CACHE_KEY = 'mmlawbook/catalog';
const TIMEOUT_MS = 15000;

/** Last fetched catalog, or the one shipped inside the app. Never needs a network. */
export async function loadLocalCatalog(): Promise<Catalog> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached !== null) return parseCatalog(JSON.parse(cached), CATALOG_URL);
  } catch {
    // An unreadable cache is replaceable: fall back to the bundled copy.
  }
  return parseCatalog(bundled, CATALOG_URL);
}

export async function fetchCatalog(): Promise<Catalog> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const url = (await loadToken()) ? `${CATALOG_API_URL}?t=${Date.now()}` : CATALOG_URL;
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache', ...(await authHeaders(url, 'application/vnd.github.raw+json')) },
    });
    // Nothing has been published yet: keep what the device already has.
    if (response.status === 404) return await loadLocalCatalog();
    if (response.status === 401) throw new AppError('Token မမှန်တော့ပါ သို့မဟုတ် သက်တမ်းကုန်ပါပြီ။ ဆက်တင်တွင် အသစ်ထည့်ပါ။');
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
    const json: unknown = await response.json();
    const catalog = parseCatalog(json, CATALOG_URL);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(json));
    return catalog;
  } finally {
    clearTimeout(timer);
  }
}

/** Keeps a catalog this device has just published, before the public copy catches up. */
export async function cacheCatalog(document: unknown): Promise<Catalog> {
  const catalog = parseCatalog(document, CATALOG_URL);
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(document));
  return catalog;
}
