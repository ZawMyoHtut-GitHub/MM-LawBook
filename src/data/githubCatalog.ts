import { isRecord, isText } from '../domain/guards';

const FILE_URL = 'https://api.github.com/repos/ZawMyoHtut-GitHub/MM-LawBook/contents/content/catalog.json';

const headers = (token: string) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' });

const encodeBase64 = (text: string): string =>
  btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));

const decodeBase64 = (data: string): string =>
  new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g, '')), (char) => char.charCodeAt(0)));

export async function readRemoteCatalog(token: string): Promise<{ document: unknown; sha: string }> {
  const response = await fetch(`${FILE_URL}?ref=main&t=${Date.now()}`, { headers: headers(token) });
  if (!response.ok) throw new Error(`GitHub token ဖြင့် စာရင်း မဖတ်နိုင်ပါ (${response.status})။`);
  const json: unknown = await response.json();
  if (!isRecord(json) || !isText(json.content) || !isText(json.sha)) throw new Error('GitHub အဖြေ မမှန်ပါ။');
  return { document: JSON.parse(decodeBase64(json.content)) as unknown, sha: json.sha };
}

/** Returns false when someone else changed the file first, so the caller can read it again. */
export async function writeRemoteCatalog(
  token: string,
  document: unknown,
  sha: string,
  message: string,
): Promise<boolean> {
  const response = await fetch(FILE_URL, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({
      message,
      sha,
      branch: 'main',
      content: encodeBase64(`${JSON.stringify(document, null, 2)}\n`),
    }),
  });
  if (response.status === 409) return false;
  if (!response.ok) {
    throw new Error(`စာရင်း မသိမ်းနိုင်ပါ (${response.status})။ Token တွင် Contents: Read and write ခွင့် ရှိရပါမည်။`);
  }
  return true;
}
