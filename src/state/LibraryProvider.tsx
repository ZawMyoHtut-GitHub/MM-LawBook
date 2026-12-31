import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { cacheCatalog, fetchCatalog, loadLocalCatalog } from '../data/catalogRepository';
import { downloadPdf, hasPdf, localPdfUri, removePdf, sharePdf } from '../data/fileStore';
import { loadUserData, saveUserData } from '../data/userStore';
import { userMessage } from '../domain/errors';
import { removeBookmark, saveProgress, toggleFavorite, upsertBookmark } from '../domain/library';
import type { Catalog, Law, ThemePreference, UserData } from '../domain/types';

type Library = {
  catalog: Catalog;
  user: UserData;
  /** 0..1 for each download in progress. */
  active: Record<string, number>;
  refreshing: boolean;
  offline: boolean;
  refresh: () => Promise<void>;
  adoptCatalog: (document: unknown) => Promise<void>;
  download: (law: Law) => Promise<void>;
  cancel: (lawId: string) => void;
  remove: (lawId: string) => void;
  /** Local file of a downloaded law, or null when it is not on the device. */
  pdfUri: (lawId: string) => string | null;
  share: (lawId: string) => void;
  toggleFavorite: (lawId: string) => void;
  setProgress: (lawId: string, page: number, totalPages: number) => void;
  addBookmark: (lawId: string, page: number, note: string) => void;
  deleteBookmark: (id: string) => void;
  setTheme: (theme: ThemePreference) => void;
};

const LibraryContext = createContext<Library | null>(null);

export function useLibrary(): Library {
  const value = useContext(LibraryContext);
  if (!value) throw new Error('useLibrary must be used inside LibraryProvider');
  return value;
}

/** Drops records whose file no longer exists on the device. */
function reconcile(data: UserData): UserData {
  const downloads = Object.fromEntries(
    Object.entries(data.downloads).filter(([id, record]) => hasPdf(id, record.version)),
  );
  return { ...data, downloads };
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [user, setUser] = useState<UserData | null>(null);
  const [active, setActive] = useState<Record<string, number>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [failed, setFailed] = useState(false);
  // One stable map for the lifetime of the provider.
  const [controllers] = useState(() => new Map<string, AbortController>());

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setCatalog(await fetchCatalog());
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const adoptCatalog = useCallback(async (document: unknown) => setCatalog(await cacheCatalog(document)), []);

  useEffect(() => {
    void (async () => {
      try {
        const [localCatalog, stored] = await Promise.all([loadLocalCatalog(), loadUserData()]);
        setCatalog(localCatalog);
        setUser(reconcile(stored));
        await refresh();
      } catch {
        // Do not continue with empty data: saving it would overwrite the user's records.
        setFailed(true);
      }
    })();
  }, [refresh]);

  useEffect(() => {
    if (user) saveUserData(user).catch(() => Alert.alert('သိမ်းဆည်း၍ မရပါ', 'ဖုန်းနေရာလွတ် စစ်ကြည့်ပါ။'));
  }, [user]);

  const update = useCallback((change: (data: UserData) => UserData) => {
    setUser((current) => (current ? change(current) : current));
  }, []);

  const download = useCallback(
    async (law: Law) => {
      if (controllers.has(law.id)) return;
      const controller = new AbortController();
      controllers.set(law.id, controller);
      setActive((a) => ({ ...a, [law.id]: 0 }));
      const previous = user?.downloads[law.id];
      try {
        await downloadPdf(law, controller.signal, (ratio) => setActive((a) => ({ ...a, [law.id]: ratio })));
        update((data) => ({
          ...data,
          downloads: {
            ...data.downloads,
            [law.id]: {
              version: law.version,
              sizeBytes: law.sizeBytes,
              md5: law.md5,
              downloadedAt: new Date().toISOString(),
            },
          },
        }));
        if (previous && previous.version !== law.version) removePdf(law.id, previous.version);
      } catch (error) {
        if (!controller.signal.aborted) {
          Alert.alert('ဒေါင်းလုဒ် မအောင်မြင်ပါ', userMessage(error));
        }
      } finally {
        controllers.delete(law.id);
        setActive(({ [law.id]: _done, ...rest }) => rest);
      }
    },
    [controllers, update, user],
  );

  const cancel = useCallback((lawId: string) => controllers.get(lawId)?.abort(), [controllers]);

  const value = useMemo<Library | null>(() => {
    if (!catalog || !user) return null;
    return {
      catalog,
      user,
      active,
      refreshing,
      offline,
      refresh,
      adoptCatalog,
      download,
      cancel,
      remove: (lawId) => {
        const record = user.downloads[lawId];
        if (record) removePdf(lawId, record.version);
        update(({ downloads: { [lawId]: _removed, ...downloads }, ...data }) => ({ ...data, downloads }));
      },
      pdfUri: (lawId) => {
        const record = user.downloads[lawId];
        return record ? localPdfUri(lawId, record.version) : null;
      },
      share: (lawId) => {
        const record = user.downloads[lawId];
        if (record) sharePdf(lawId, record.version).catch(() => Alert.alert('မျှဝေ၍ မရပါ'));
      },
      toggleFavorite: (lawId) => update((d) => toggleFavorite(d, lawId)),
      setProgress: (lawId, page, totalPages) =>
        update((d) => saveProgress(d, lawId, { page, totalPages, updatedAt: new Date().toISOString() })),
      addBookmark: (lawId, page, note) =>
        update((d) =>
          upsertBookmark(d, {
            id: `${lawId}-${page}-${Date.now()}`,
            lawId,
            page,
            note: note.trim(),
            createdAt: new Date().toISOString(),
          }),
        ),
      deleteBookmark: (id) => update((d) => removeBookmark(d, id)),
      setTheme: (theme) => update((d) => ({ ...d, theme })),
    };
  }, [catalog, user, active, refreshing, offline, refresh, download, cancel, update, adoptCatalog]);

  if (failed) throw new Error('Saved data could not be read. Restart the app.');
  return value ? <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider> : null;
}
