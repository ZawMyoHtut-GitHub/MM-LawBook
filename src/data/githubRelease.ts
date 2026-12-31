import { type File, UploadType } from 'expo-file-system';

import { isPositiveInt, isRecord, isText } from '../domain/guards';

const REPO = 'ZawMyoHtut-GitHub/MM-LawBook';
const TAG = 'laws';

const headers = (token: string) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' });

/** All PDFs are kept as files of one release, which is created on first use. */
async function releaseId(token: string): Promise<number> {
  const base = `https://api.github.com/repos/${REPO}/releases`;
  let response = await fetch(`${base}/tags/${TAG}`, { headers: headers(token) });
  if (response.status === 404) {
    response = await fetch(base, {
      method: 'POST',
      headers: headers(token),
      body: JSON.stringify({ tag_name: TAG, name: 'Law PDFs', target_commitish: 'main' }),
    });
  }
  const json: unknown = response.ok ? await response.json() : null;
  if (!isRecord(json) || !isPositiveInt(json.id)) {
    throw new Error(`GitHub Release မဖွင့်နိုင်ပါ (${response.status})။ Token တွင် Contents: Read and write ခွင့် ရှိရပါမည်။`);
  }
  return json.id;
}

/** Uploads one PDF and returns its public download link. */
export async function uploadPdfAsset(
  token: string,
  fileName: string,
  file: File,
  onProgress: (ratio: number) => void,
): Promise<string> {
  const id = await releaseId(token);
  const result = await file.upload(
    `https://uploads.github.com/repos/${REPO}/releases/${id}/assets?name=${encodeURIComponent(fileName)}`,
    {
      httpMethod: 'POST',
      uploadType: UploadType.BINARY_CONTENT,
      headers: { ...headers(token), 'Content-Type': 'application/pdf' },
      onProgress: ({ bytesSent, totalBytes }) => onProgress(totalBytes > 0 ? bytesSent / totalBytes : 0),
    },
  );
  const json: unknown = result.status === 201 ? JSON.parse(result.body) : null;
  if (!isRecord(json) || !isText(json.browser_download_url)) {
    throw new Error(`PDF တင်၍ မရပါ (${result.status})။`);
  }
  return json.browser_download_url;
}
