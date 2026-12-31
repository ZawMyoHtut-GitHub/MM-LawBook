import { loadToken } from './adminStore';
import { LAWS_REPO } from './config';

const API_PREFIX = `https://api.github.com/repos/${LAWS_REPO}/`;

/** The token is attached only to requests for the law repository's own API, never elsewhere. */
export async function authHeaders(url: string, accept: string): Promise<Record<string, string>> {
  if (!url.startsWith(API_PREFIX)) return {};
  const token = await loadToken();
  return token ? { Authorization: `Bearer ${token}`, Accept: accept } : { Accept: accept };
}
