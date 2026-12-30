import { CryptoDigestAlgorithm, digest } from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

import { MAX_UPLOAD_BYTES } from '../domain/upload';

export type PickedPdf = { file: File; name: string; sizeBytes: number; md5: string; sha1: string };

export async function pickPdf(): Promise<PickedPdf | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const file = new File(asset.uri);
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('ဖိုင်သည် 25 MB ထက် မကြီးရပါ။');
  const bytes = await file.bytes();
  if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('PDF ဖိုင် မဟုတ်ပါ။');
  const md5 = file.md5;
  if (!md5) throw new Error('ဖိုင်ကို ဖတ်၍ မရပါ။');
  const hash = new Uint8Array(await digest(CryptoDigestAlgorithm.SHA1, bytes));
  const sha1 = Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return { file, name: asset.name, sizeBytes: file.size, md5, sha1 };
}
