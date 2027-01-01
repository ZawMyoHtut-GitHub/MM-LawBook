import type { Bookmark, Catalog, DownloadRecord, Law, Progress, UserData } from './types';

export const emptyUserData = (): UserData => ({
  schemaVersion: 1,
  downloads: {},
  progress: {},
  bookmarks: [],
  favorites: [],
  theme: 'system',
});

export type DownloadStatus = 'none' | 'downloaded' | 'update';

export function downloadStatus(law: Law, record: DownloadRecord | undefined): DownloadStatus {
  if (!record) return 'none';
  return law.version > record.version ? 'update' : 'downloaded';
}

export function isDownloadValid(law: Law, actual: { sizeBytes: number | null; md5: string | null }): boolean {
  return actual.sizeBytes === law.sizeBytes && actual.md5 === law.md5;
}

export function toggleFavorite(data: UserData, lawId: string): UserData {
  const favorites = data.favorites.includes(lawId)
    ? data.favorites.filter((id) => id !== lawId)
    : [...data.favorites, lawId];
  return { ...data, favorites };
}

export function saveProgress(data: UserData, lawId: string, progress: Progress): UserData {
  return { ...data, progress: { ...data.progress, [lawId]: progress } };
}

/** One bookmark per law page: saving again replaces the note. */
export function upsertBookmark(data: UserData, bookmark: Bookmark): UserData {
  const others = data.bookmarks.filter((b) => b.lawId !== bookmark.lawId || b.page !== bookmark.page);
  return { ...data, bookmarks: [bookmark, ...others] };
}

export function removeBookmark(data: UserData, id: string): UserData {
  return { ...data, bookmarks: data.bookmarks.filter((b) => b.id !== id) };
}

export function recentLawIds(data: UserData, limit: number): string[] {
  return Object.entries(data.progress)
    .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
    .map(([id]) => id);
}

export function totalDownloadedBytes(data: UserData): number {
  return Object.values(data.downloads).reduce((sum, record) => sum + record.sizeBytes, 0);
}

/** Laws that appeared or got a newer file since the previous list and are not on the device yet. */
export function newLaws(previous: Catalog, next: Catalog, downloads: UserData['downloads']): Law[] {
  const known = new Map(previous.laws.map((law) => [law.id, law.version]));
  return next.laws.filter(
    (law) => law.version > (known.get(law.id) ?? 0) && downloadStatus(law, downloads[law.id]) !== 'downloaded',
  );
}
