import { useEffect, useState } from 'react';

import { type AdminKeys, clearAdminKeys, loadAdminKeys, saveAdminKeys } from '../data/adminStore';
import { authorizeB2, isPubliclyReadable, uploadToB2 } from '../data/b2';
import { readRemoteCatalog, writeRemoteCatalog } from '../data/githubCatalog';
import { type PickedPdf, pickPdf } from '../data/pdfPicker';
import { formError, publicFileUrl, type UploadForm, upsertLaw } from '../domain/upload';
import { useLibrary } from './LibraryProvider';

const message = (error: unknown): string =>
  error instanceof Error ? error.message : 'မအောင်မြင်ပါ။ အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပါ။';

export function useAdmin() {
  const { adoptCatalog } = useLibrary();
  /** undefined while loading, null when no keys are saved. */
  const [keys, setKeys] = useState<AdminKeys | null | undefined>(undefined);
  const [picked, setPicked] = useState<PickedPdf | null>(null);
  const [busy, setBusy] = useState(false);
  const [ratio, setRatio] = useState(0);
  const [status, setStatus] = useState('');

  useEffect(() => {
    loadAdminKeys().then(setKeys, () => setKeys(null));
  }, []);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setStatus('');
    try {
      await work();
    } catch (error) {
      setStatus(message(error));
    } finally {
      setBusy(false);
    }
  };

  return {
    keys,
    picked,
    busy,
    ratio,
    status,
    /** Saves only after both keys have been accepted. */
    connect: (input: AdminKeys) =>
      run(async () => {
        const next = {
          b2KeyId: input.b2KeyId.trim(),
          b2Key: input.b2Key.trim(),
          githubToken: input.githubToken.trim(),
        };
        await authorizeB2(next.b2KeyId, next.b2Key);
        await readRemoteCatalog(next.githubToken);
        await saveAdminKeys(next);
        setKeys(next);
      }),
    disconnect: () =>
      run(async () => {
        await clearAdminKeys();
        setKeys(null);
      }),
    pick: () =>
      run(async () => {
        const next = await pickPdf();
        if (next) setPicked(next);
      }),
    publish: (form: UploadForm, existingId: string | null, done: () => void) =>
      run(async () => {
        const invalid = formError(form);
        if (invalid) throw new Error(invalid);
        if (!keys || !picked) throw new Error('PDF ဖိုင် ရွေးပါ။');
        const id = existingId ?? `law-${Date.now().toString(36)}`;
        // Both sign-ins are checked before any bytes are sent.
        const session = await authorizeB2(keys.b2KeyId, keys.b2Key);
        await readRemoteCatalog(keys.githubToken);
        const fileName = `laws/${id}-${picked.md5.slice(0, 8)}.pdf`;
        setRatio(0);
        await uploadToB2(session, fileName, picked.file, picked.sha1, setRatio);
        const url = publicFileUrl(session.downloadUrl, session.bucketName, fileName);
        if (!(await isPubliclyReadable(url))) {
          throw new Error('ဖိုင်ကို ဖတ်၍မရပါ။ B2 bucket ကို Public ထားပါ။');
        }
        const pdf = { url, sizeBytes: picked.sizeBytes, md5: picked.md5 };
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const { document, sha } = await readRemoteCatalog(keys.githubToken);
          const next = upsertLaw(document, id, form, pdf, new Date().toISOString());
          if (await writeRemoteCatalog(keys.githubToken, next, sha, `Publish law ${id}`)) {
            await adoptCatalog(next);
            setPicked(null);
            setStatus('တင်ပြီးပါပြီ။ အခြားဖုန်းများတွင် ၅ မိနစ်ခန့်အတွင်း ပေါ်ပါမည်။');
            done();
            return;
          }
        }
        throw new Error('စာရင်းကို တစ်ပြိုင်နက် ပြင်နေသဖြင့် မသိမ်းနိုင်ပါ။ ထပ်ကြိုးစားပါ။');
      }),
  };
}
