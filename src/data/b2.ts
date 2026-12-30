import { type File, UploadType } from 'expo-file-system';

import { isRecord, isText } from '../domain/guards';
import { encodeFileName } from '../domain/upload';

export type B2Session = {
  apiUrl: string;
  downloadUrl: string;
  token: string;
  bucketId: string;
  bucketName: string;
};

/** Signs in with an application key that is limited to one bucket. */
export async function authorizeB2(keyId: string, key: string): Promise<B2Session> {
  const response = await fetch('https://api.backblazeb2.com/b2api/v4/b2_authorize_account', {
    headers: { Authorization: `Basic ${btoa(`${keyId}:${key}`)}` },
  });
  if (!response.ok) throw new Error('B2 keyID သို့မဟုတ် applicationKey မမှန်ပါ။');
  const json: unknown = await response.json();
  const info = isRecord(json) && isRecord(json.apiInfo) ? json.apiInfo.storageApi : null;
  const allowed = isRecord(info) && isRecord(info.allowed) ? info.allowed : null;
  const buckets: unknown = allowed?.buckets;
  const bucket: unknown = Array.isArray(buckets) && buckets.length === 1 ? buckets[0] : null;
  if (!isRecord(json) || !isRecord(info) || !isRecord(bucket)) {
    throw new Error('Bucket တစ်ခုတည်းကိုသာ ခွင့်ပြုထားသော B2 key ကို သုံးပါ။');
  }
  const { apiUrl, downloadUrl } = info;
  const { authorizationToken: token } = json;
  if (!isText(apiUrl) || !isText(downloadUrl) || !isText(token) || !isText(bucket.id) || !isText(bucket.name)) {
    throw new Error('B2 မှ မမျှော်လင့်သော အဖြေ ရပါသည်။');
  }
  return { apiUrl, downloadUrl, token, bucketId: bucket.id, bucketName: bucket.name };
}

export async function uploadToB2(
  session: B2Session,
  fileName: string,
  file: File,
  sha1: string,
  onProgress: (ratio: number) => void,
): Promise<void> {
  const response = await fetch(
    `${session.apiUrl}/b2api/v3/b2_get_upload_url?bucketId=${encodeURIComponent(session.bucketId)}`,
    { headers: { Authorization: session.token } },
  );
  const target: unknown = response.ok ? await response.json() : null;
  if (!isRecord(target) || !isText(target.uploadUrl) || !isText(target.authorizationToken)) {
    throw new Error('B2 upload လိပ်စာ မရပါ။ key တွင် writeFiles ခွင့် ရှိရပါမည်။');
  }
  const result = await file.upload(target.uploadUrl, {
    httpMethod: 'POST',
    uploadType: UploadType.BINARY_CONTENT,
    headers: {
      Authorization: target.authorizationToken,
      'X-Bz-File-Name': encodeFileName(fileName),
      'Content-Type': 'application/pdf',
      'X-Bz-Content-Sha1': sha1,
    },
    onProgress: ({ bytesSent, totalBytes }) => onProgress(totalBytes > 0 ? bytesSent / totalBytes : 0),
  });
  if (result.status !== 200) throw new Error(`B2 upload မအောင်မြင်ပါ (${result.status})။`);
}

export async function isPubliclyReadable(url: string): Promise<boolean> {
  return (await fetch(url, { method: 'HEAD' })).ok;
}
