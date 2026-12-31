import bundled from '../../content/catalog.json';
import { isRecord, isText } from '../domain/guards';
import { CATALOG_PATH, LAWS_REPO } from './config';

const REPO_URL = `https://api.github.com/repos/${LAWS_REPO}`;
const FILE_URL = `${REPO_URL}/contents/${CATALOG_PATH}`;

const headers = (token: string) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' });

const encodeBase64 = (text: string): string =>
  btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));

const decodeBase64 = (data: string): string =>
  new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g, '')), (char) => char.charCodeAt(0)));

/** Confirms that GitHub accepts the token and that the repository can be seen with it. */
export async function checkToken(token: string): Promise<void> {
  const response = await fetch(REPO_URL, { headers: headers(token) });
  if (response.status === 401) throw new Error('Token မမှန်ပါ သို့မဟုတ် သက်တမ်းကုန်ပါပြီ။');
  if (!response.ok) throw new Error(`${LAWS_REPO} ကို မတွေ့ပါ (${response.status})။`);
}

/** A repository without a catalog yet starts from the empty one shipped in the app (sha is null). */
export async function readRemoteCatalog(token: string): Promise<{ document: unknown; sha: string | null }> {
  await checkToken(token);
  const response = await fetch(`${FILE_URL}?t=${Date.now()}`, { headers: headers(token) });
  if (response.status === 404) return { document: bundled, sha: null };
  if (!response.ok) throw new Error(`GitHub မှ စာရင်း မဖတ်နိုင်ပါ (${response.status})။`);
  const json: unknown = await response.json();
  if (!isRecord(json) || !isText(json.content) || !isText(json.sha)) throw new Error('GitHub အဖြေ မမှန်ပါ။');
  return { document: JSON.parse(decodeBase64(json.content)) as unknown, sha: json.sha };
}

/** Returns false when someone else changed the file first, so the caller can read it again. */
export async function writeRemoteCatalog(
  token: string,
  document: unknown,
  sha: string | null,
  message: string,
): Promise<boolean> {
  const response = await fetch(FILE_URL, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({
      message,
      ...(sha === null ? {} : { sha }),
      content: encodeBase64(`${JSON.stringify(document, null, 2)}\n`),
    }),
  });
  if (response.status === 409) return false;
  if (!response.ok) {
    throw new Error(`စာရင်း မသိမ်းနိုင်ပါ (${response.status})။ Token တွင် Contents: Read and write ခွင့် ရှိရပါမည်။`);
  }
  return true;
}
