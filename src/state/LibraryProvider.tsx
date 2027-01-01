import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { cacheCatalog, fetchCatalog, loadLocalCatalog } from '../data/catalogRepository';
import { downloadPdf, hasPdf, localPdfUri, removePdf, sharePdf } from '../data/fileStore';
import { loadUserData, saveUserData } from '../data/userStore';
import { AppError, userMessage } from '../domain/errors';
import { toMyanmarDigits } from '../domain/format';
import { newLaws, removeBookmark, saveProgress, toggleFavorite, upsertBookmark } from '../domain/library';
import type { Catalog, Law, ThemePreference, UserData } from '../domain/types';
import { showDialog, showToast } from './feedback';

type Library = {
  catalog: Catalog;
  user: UserData;
  /** 0..1 for each download in progress. */
  active: Record<string, number>;
  refreshing: boolean;
  offline: boolean;
  /** announce: tell the person the outcome, for a check they asked for. */
  refresh: (announce?: boolean) => Promise<void>;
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

  const adoptCatalog = useCallback(async (document: unknown) => setCatalog(await cacheCatalog(document)), []);

  useEffect(() => {
    if (user) saveUserData(user).catch(() => showDialog('သိမ်းဆည်း၍ မရပါ', 'ဖုန်းနေရာလွတ် စစ်ကြည့်ပါ။'));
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
      try {
        const previous = (await loadUserData()).downloads[law.id];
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
        showToast(`ဒေါင်းပြီးပါပြီ - ${law.titleMm}`);
      } catch (error) {
        if (!controller.signal.aborted) {
          showDialog('ဒေါင်းလုဒ် မအောင်မြင်ပါ', userMessage(error));
        }
      } finally {
        controllers.delete(law.id);
        setActive(({ [law.id]: _done, ...rest }) => rest);
      }
    },
    [controllers, update],
  );

  const cancel = useCallback(
    (lawId: string) => {
      controllers.get(lawId)?.abort();
      showToast('ဒေါင်းလုဒ် ရပ်လိုက်ပါပြီ');
    },
    [controllers],
  );

  /** Holds an entry while a check is running, so two never overlap. */
  const [checking] = useState(() => new Set<'catalog'>());

  const offerDownload = useCallback((laws: Law[]) => {
    showDialog(
      `ဥပဒေအသစ် ${toMyanmarDigits(laws.length)} ခု တွေ့ပါသည်`,
      `${laws.map((law) => law.titleMm).join('၊ ')}\n\nဖုန်းထဲ သိမ်းမလား။`,
      [
        {
          label: 'သိမ်းမည်',
          onPress: () =>
            void (async () => {
              // One at a time, to go easy on slow connections.
              for (const law of laws) await download(law);
            })(),
        },
        { label: 'နောက်မှ', variant: 'outline' },
      ],
    );
  }, [download]);

  const refresh = useCallback(
    async (announce = false) => {
      if (checking.has('catalog')) return;
      checking.add('catalog');
      setRefreshing(true);
      try {
        const previous = await loadLocalCatalog();
        const next = await fetchCatalog();
        const { downloads } = reconcile(await loadUserData());
        setCatalog(next);
        setOffline(false);
        const fresh = newLaws(previous, next, downloads);
        if (fresh.length > 0) offerDownload(fresh);
        else if (announce) showToast('စာရင်း အသစ်ဆုံး ဖြစ်ပါပြီ');
      } catch (error) {
        setOffline(true);
        if (error instanceof AppError || announce) showToast(userMessage(error));
      } finally {
        checking.delete('catalog');
        setRefreshing(false);
      }
    },
    [checking, offerDownload],
  );

  useEffect(() => {
    void (async () => {
      try {
        const [localCatalog, stored] = await Promise.all([loadLocalCatalog(), loadUserData()]);
        const data = reconcile(stored);
        setCatalog(localCatalog);
        setUser(data);
        await refresh();
      } catch {
        // Do not continue with empty data: saving it would overwrite the user's records.
        setFailed(true);
      }
    })();
  }, [refresh]);

  // Checks again on returning to the app. With a saved token this also keeps the token in use.
  const ready = user !== null;
  useEffect(() => {
    if (!ready) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [ready, refresh]);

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
        showToast('ဖုန်းထဲမှ ဖျက်ပြီးပါပြီ');
      },
      pdfUri: (lawId) => {
        const record = user.downloads[lawId];
        return record ? localPdfUri(lawId, record.version) : null;
      },
      share: (lawId) => {
        const record = user.downloads[lawId];
        if (record) sharePdf(lawId, record.version).catch(() => showDialog('မျှဝေ၍ မရပါ'));
      },
      toggleFavorite: (lawId) => {
        showToast(user.favorites.includes(lawId) ? 'အကြိုက်ဆုံးမှ ဖယ်ပြီးပါပြီ' : 'အကြိုက်ဆုံးထဲ ထည့်ပြီးပါပြီ');
        update((d) => toggleFavorite(d, lawId));
      },
      setProgress: (lawId, page, totalPages) =>
        update((d) => saveProgress(d, lawId, { page, totalPages, updatedAt: new Date().toISOString() })),
      addBookmark: (lawId, page, note) => {
        update((d) =>
          upsertBookmark(d, {
            id: `${lawId}-${page}-${Date.now()}`,
            lawId,
            page,
            note: note.trim(),
            createdAt: new Date().toISOString(),
          }),
        );
        showToast('စာမျက်နှာ မှတ်ပြီးပါပြီ');
      },
      deleteBookmark: (id) => {
        update((d) => removeBookmark(d, id));
        showToast('မှတ်ထားသည်ကို ဖျက်ပြီးပါပြီ');
      },
      setTheme: (theme) => update((d) => ({ ...d, theme })),
    };
  }, [catalog, user, active, refreshing, offline, refresh, download, cancel, update, adoptCatalog]);

  if (failed) throw new Error('Saved data could not be read. Restart the app.');
  return value ? <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider> : null;
}
