import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { AppError } from '../domain/errors';

import { isDownloadValid } from '../domain/library';
import type { Law } from '../domain/types';
import { authHeaders } from './remote';

const folder = () => new Directory(Paths.document, 'laws');
const pdfFile = (lawId: string, version: number) => new File(folder(), `${lawId}.v${version}.pdf`);

export const localPdfUri = (lawId: string, version: number): string => pdfFile(lawId, version).uri;
export const hasPdf = (lawId: string, version: number): boolean => pdfFile(lawId, version).exists;

export function removePdf(lawId: string, version: number): void {
  const file = pdfFile(lawId, version);
  if (file.exists) file.delete();
}

/** Downloads to a temporary file and keeps it only if size and checksum match the catalog. */
export async function downloadPdf(law: Law, signal: AbortSignal, onProgress: (ratio: number) => void): Promise<void> {
  folder().create({ idempotent: true, intermediates: true });
  const part = new File(folder(), `${law.id}.part`);
  if (part.exists) part.delete();
  try {
    await File.downloadFileAsync(law.url, part, {
      signal,
      headers: await authHeaders(law.url, 'application/octet-stream'),
      onProgress: ({ bytesWritten }) => onProgress(Math.min(1, bytesWritten / law.sizeBytes)),
    });
    if (!isDownloadValid(law, { sizeBytes: part.size, md5: part.md5 })) {
      throw new AppError('ဖိုင် မပြည့်စုံပါ။ ထပ်ဒေါင်းပါ။');
    }
    const target = pdfFile(law.id, law.version);
    if (target.exists) target.delete();
    await part.move(target);
  } finally {
    const leftover = new File(folder(), `${law.id}.part`);
    if (leftover.exists) leftover.delete();
  }
}

export async function sharePdf(lawId: string, version: number): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(localPdfUri(lawId, version), { mimeType: 'application/pdf' });
  }
}
