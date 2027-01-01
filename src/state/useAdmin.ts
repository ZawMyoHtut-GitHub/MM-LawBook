import { useEffect, useState } from 'react';

import { clearToken, loadToken, saveToken } from '../data/adminStore';
import { checkToken, readRemoteCatalog, writeRemoteCatalog } from '../data/githubCatalog';
import { uploadPdfAsset } from '../data/githubRelease';
import { type PickedPdf, pickPdf } from '../data/pdfPicker';
import { AppError, userMessage } from '../domain/errors';
import { formError, type UploadForm, upsertLaw } from '../domain/upload';
import { showToast } from './feedback';
import { useLibrary } from './LibraryProvider';

export function useAdmin() {
  const { adoptCatalog } = useLibrary();
  /** undefined while loading, null when no token is saved. */
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [picked, setPicked] = useState<PickedPdf | null>(null);
  const [busy, setBusy] = useState(false);
  const [ratio, setRatio] = useState(0);
  const [status, setStatus] = useState('');

  useEffect(() => {
    loadToken().then(setToken, () => setToken(null));
  }, []);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setStatus('');
    try {
      await work();
    } catch (error) {
      setStatus(userMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return {
    token,
    picked,
    busy,
    ratio,
    status,
    /** Saves only after GitHub has accepted the token. */
    connect: (input: string) =>
      run(async () => {
        const next = input.trim();
        if (!next) throw new AppError('Token ထည့်ပါ။');
        await checkToken(next);
        await saveToken(next);
        setToken(next);
        showToast('Token သိမ်းပြီးပါပြီ');
      }),
    disconnect: () =>
      run(async () => {
        await clearToken();
        setToken(null);
        showToast('Token ဖျက်ပြီးပါပြီ');
      }),
    pick: () =>
      run(async () => {
        const next = await pickPdf();
        if (next) setPicked(next);
      }),
    publish: (form: UploadForm, existingId: string | null, done: () => void) =>
      run(async () => {
        const invalid = formError(form);
        if (invalid) throw new AppError(invalid);
        if (!token || !picked) throw new AppError('PDF ဖိုင် ရွေးပါ။');
        const id = existingId ?? `law-${Date.now().toString(36)}`;
        // Token and write permission are checked before any bytes are sent. Writing the
        // first catalog also gives an empty repository the commit that a release needs.
        const start = await readRemoteCatalog(token);
        if (start.sha === null) await writeRemoteCatalog(token, start.document, null, 'Create law catalog');
        setRatio(0);
        const url = await uploadPdfAsset(token, `${id}-${Date.now()}.pdf`, picked.file, setRatio);
        const pdf = { url, sizeBytes: picked.sizeBytes, md5: picked.md5 };
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const { document, sha } = await readRemoteCatalog(token);
          const next = upsertLaw(document, id, form, pdf, new Date().toISOString());
          if (await writeRemoteCatalog(token, next, sha, `Publish law ${id}`)) {
            await adoptCatalog(next);
            setPicked(null);
            setStatus('တင်ပြီးပါပြီ။ အခြားဖုန်းများတွင် ၅ မိနစ်ခန့်အတွင်း ပေါ်ပါမည်။');
            done();
            showToast('ဥပဒေ တင်ပြီးပါပြီ');
            return;
          }
        }
        throw new AppError('စာရင်းကို တစ်ပြိုင်နက် ပြင်နေသဖြင့် မသိမ်းနိုင်ပါ။ ထပ်ကြိုးစားပါ။');
      }),
  };
}
