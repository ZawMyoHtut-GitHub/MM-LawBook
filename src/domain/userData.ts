import { isPositiveInt, isRecord, isText } from './guards';
import { emptyUserData } from './library';
import type { Bookmark, DownloadRecord, Progress, UserData } from './types';

function parseMap<T>(value: unknown, parse: (entry: Record<string, unknown>) => T | null): Record<string, T> {
  const result: Record<string, T> = {};
  if (!isRecord(value)) return result;
  for (const [key, entry] of Object.entries(value)) {
    const parsed = isRecord(entry) ? parse(entry) : null;
    if (parsed !== null) result[key] = parsed;
  }
  return result;
}

function parseDownload({ version, sizeBytes, md5, downloadedAt }: Record<string, unknown>): DownloadRecord | null {
  return isPositiveInt(version) && isPositiveInt(sizeBytes) && isText(md5) && isText(downloadedAt)
    ? { version, sizeBytes, md5, downloadedAt }
    : null;
}

function parseProgress({ page, totalPages, updatedAt }: Record<string, unknown>): Progress | null {
  return isPositiveInt(page) && isPositiveInt(totalPages) && isText(updatedAt) ? { page, totalPages, updatedAt } : null;
}

function parseBookmark(value: unknown): Bookmark | null {
  if (!isRecord(value)) return null;
  const { id, lawId, page, note, createdAt } = value;
  return isText(id) && isText(lawId) && isPositiveInt(page) && typeof note === 'string' && isText(createdAt)
    ? { id, lawId, page, note, createdAt }
    : null;
}

/** Returns null when the stored text is not a document this version understands. */
export function parseUserData(raw: string): UserData | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || value.schemaVersion !== 1) return null;
  const { theme, bookmarks, favorites } = value;
  return {
    ...emptyUserData(),
    downloads: parseMap(value.downloads, parseDownload),
    progress: parseMap(value.progress, parseProgress),
    bookmarks: Array.isArray(bookmarks) ? bookmarks.map(parseBookmark).filter((b): b is Bookmark => b !== null) : [],
    favorites: Array.isArray(favorites) ? favorites.filter(isText) : [],
    theme: theme === 'light' || theme === 'dark' ? theme : 'system',
  };
}
