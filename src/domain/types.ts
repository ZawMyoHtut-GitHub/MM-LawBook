export type Category = { id: string; nameMm: string; icon: string };

export type Law = {
  id: string;
  titleMm: string;
  titleEn: string;
  categoryId: string;
  year: number;
  lawNumber: string;
  url: string;
  sizeBytes: number;
  md5: string;
  version: number;
  isSample: boolean;
};

export type Catalog = { schemaVersion: 1; updatedAt: string; categories: Category[]; laws: Law[] };

export type DownloadRecord = { version: number; sizeBytes: number; md5: string; downloadedAt: string };
export type Progress = { page: number; totalPages: number; updatedAt: string };
export type Bookmark = { id: string; lawId: string; page: number; note: string; createdAt: string };
export type ThemePreference = 'system' | 'light' | 'dark';

export type UserData = {
  schemaVersion: 1;
  downloads: Record<string, DownloadRecord>;
  progress: Record<string, Progress>;
  bookmarks: Bookmark[];
  favorites: string[];
  theme: ThemePreference;
};
