import { isRecord, isText } from './guards';

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export type UploadForm = { titleMm: string; titleEn: string; categoryId: string; year: string; lawNumber: string };
export type UploadedPdf = { url: string; sizeBytes: number; md5: string };

/** Returns a message for the user, or null when the form can be published. */
export function formError(form: UploadForm): string | null {
  if (form.titleMm.trim() === '') return 'ခေါင်းစဉ် ထည့်ပါ။';
  if (form.categoryId === '') return 'အမျိုးအစား ရွေးပါ။';
  if (!/^[12]\d{3}$/.test(toAsciiDigits(form.year.trim()))) return 'ခုနှစ်ကို ဂဏန်း ၄ လုံးဖြင့် ထည့်ပါ။';
  return null;
}

export const toAsciiDigits = (text: string): string =>
  text.replace(/[၀-၉]/g, (digit) => String('၀၁၂၃၄၅၆၇၈၉'.indexOf(digit)));

export const publicFileUrl = (downloadUrl: string, bucketName: string, fileName: string): string =>
  `${downloadUrl}/file/${encodeURIComponent(bucketName)}/${encodeFileName(fileName)}`;

export const encodeFileName = (fileName: string): string => fileName.split('/').map(encodeURIComponent).join('/');

/**
 * Adds a law to the raw catalog document, or replaces the one with the same id.
 * Other entries and unknown fields are kept exactly as they are.
 */
export function upsertLaw(
  document: unknown,
  id: string,
  form: UploadForm,
  pdf: UploadedPdf,
  now: string,
): Record<string, unknown> {
  if (!isRecord(document) || document.schemaVersion !== 1 || !Array.isArray(document.laws)) {
    throw new Error('Unsupported catalog format');
  }
  const laws: unknown[] = document.laws;
  const isSame = (law: unknown): law is Record<string, unknown> => isRecord(law) && law.id === id;
  const previous = laws.find(isSame);
  const oldVersion = previous && typeof previous.version === 'number' ? previous.version : 0;
  const unchanged = previous !== undefined && isText(previous.md5) && previous.md5 === pdf.md5;
  const entry = {
    id,
    titleMm: form.titleMm.trim(),
    titleEn: form.titleEn.trim(),
    categoryId: form.categoryId,
    year: Number(toAsciiDigits(form.year.trim())),
    lawNumber: form.lawNumber.trim(),
    url: pdf.url,
    sizeBytes: pdf.sizeBytes,
    md5: pdf.md5,
    version: unchanged ? Math.max(oldVersion, 1) : oldVersion + 1,
    isSample: false,
  };
  return { ...document, updatedAt: now, laws: [...laws.filter((law) => !isSame(law)), entry] };
}
