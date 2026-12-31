import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

import { AppError } from '../domain/errors';
import { MAX_UPLOAD_BYTES } from '../domain/upload';

export type PickedPdf = { file: File; name: string; sizeBytes: number; md5: string };

export async function pickPdf(): Promise<PickedPdf | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const file = new File(asset.uri);
  if (file.size > MAX_UPLOAD_BYTES) throw new AppError('ဖိုင်သည် 25 MB ထက် မကြီးရပါ။');
  const bytes = await file.bytes();
  if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new AppError('PDF ဖိုင် မဟုတ်ပါ။');
  const md5 = file.md5;
  if (!md5) throw new AppError('ဖိုင်ကို ဖတ်၍ မရပါ။');
  return { file, name: asset.name, sizeBytes: file.size, md5 };
}
