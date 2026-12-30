import { isPositiveInt, isRecord, isText } from './guards';
import type { Catalog, Category, Law } from './types';

/** Ids become file names, so only a safe character set is accepted. */
const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,80}$/;
const MD5 = /^[a-f0-9]{32}$/;

/** Absolute URLs must be https. Relative paths resolve against the catalog's own URL. */
export function resolvePdfUrl(url: string, catalogUrl: string): string | null {
  if (url.startsWith('https://')) return url;
  if (url.includes(':') || url.startsWith('/') || url.split('/').includes('..')) return null;
  return catalogUrl.slice(0, catalogUrl.lastIndexOf('/') + 1) + url;
}

function parseCategory(value: unknown): Category | null {
  if (!isRecord(value)) return null;
  const { id, nameMm, icon } = value;
  return isText(id) && isText(nameMm) && isText(icon) ? { id, nameMm, icon } : null;
}

function parseLaw(value: unknown, catalogUrl: string): Law | null {
  if (!isRecord(value)) return null;
  const { id, titleMm, titleEn, categoryId, year, lawNumber, url, sizeBytes, md5, version, isSample } = value;
  if (!isText(id) || !SAFE_ID.test(id) || !isText(titleMm) || !isText(categoryId)) return null;
  if (!isPositiveInt(year) || !isPositiveInt(sizeBytes) || !isPositiveInt(version)) return null;
  if (!isText(md5) || !MD5.test(md5) || !isText(url)) return null;
  const resolved = resolvePdfUrl(url, catalogUrl);
  if (resolved === null) return null;
  return {
    id,
    titleMm,
    titleEn: typeof titleEn === 'string' ? titleEn : '',
    categoryId,
    year,
    lawNumber: typeof lawNumber === 'string' ? lawNumber : '',
    url: resolved,
    sizeBytes,
    md5,
    version,
    isSample: isSample === true,
  };
}

/** Throws on a broken document; skips single invalid or duplicate entries. */
export function parseCatalog(input: unknown, catalogUrl: string): Catalog {
  if (!isRecord(input) || input.schemaVersion !== 1 || !Array.isArray(input.categories) || !Array.isArray(input.laws)) {
    throw new Error('Unsupported catalog format');
  }
  const categories = input.categories.map(parseCategory).filter((c): c is Category => c !== null);
  const seen = new Set<string>();
  const laws: Law[] = [];
  for (const raw of input.laws) {
    const law = parseLaw(raw, catalogUrl);
    if (law && !seen.has(law.id)) {
      seen.add(law.id);
      laws.push(law);
    }
  }
  return { schemaVersion: 1, updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : '', categories, laws };
}
