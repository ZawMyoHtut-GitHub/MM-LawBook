import { parseCatalog, resolvePdfUrl } from '../src/domain/catalog';
import { downloadStatus, emptyUserData, isDownloadValid, upsertBookmark } from '../src/domain/library';
import { filterLaws } from '../src/domain/search';
import { parseUserData } from '../src/domain/userData';
import bundled from '../content/catalog.json';

const base = 'https://example.com/content/catalog.json';
const entry = {
  id: 'a',
  titleMm: 'ဥပဒေ',
  categoryId: 'civil',
  year: 2016,
  url: 'pdf/a.pdf',
  sizeBytes: 10,
  md5: 'a'.repeat(32),
  version: 2,
};
const doc = (laws: unknown[]) => ({ schemaVersion: 1, categories: [], laws });

test('resolves relative paths and rejects unsafe URLs', () => {
  expect(resolvePdfUrl('pdf/a.pdf', base)).toBe('https://example.com/content/pdf/a.pdf');
  expect(resolvePdfUrl('http://x/a.pdf', base)).toBeNull();
  expect(resolvePdfUrl('file:///a.pdf', base)).toBeNull();
  expect(resolvePdfUrl('../a.pdf', base)).toBeNull();
});

test('skips invalid and duplicate laws, rejects unknown formats', () => {
  const catalog = parseCatalog(doc([entry, entry, { ...entry, id: '../x' }, { ...entry, id: 'b', md5: 'no' }]), base);
  expect(catalog.laws.map((l) => l.id)).toEqual(['a']);
  expect(() => parseCatalog({ schemaVersion: 2 }, base)).toThrow();
});

test('every bundled law is valid and has a known category', () => {
  const catalog = parseCatalog(bundled, base);
  expect(catalog.laws).toHaveLength(bundled.laws.length);
  const categories = new Set(catalog.categories.map((c) => c.id));
  expect(catalog.laws.every((l) => categories.has(l.categoryId))).toBe(true);
});

test('search matches Myanmar digits and ignores spacing', () => {
  const [law] = parseCatalog(doc([entry]), base).laws;
  expect(filterLaws([law!], '၂၀၁၆', null)).toHaveLength(1);
  expect(filterLaws([law!], 'ဥပ ဒေ', 'civil')).toHaveLength(1);
  expect(filterLaws([law!], '', 'land')).toHaveLength(0);
});

test('detects updates and verifies downloads', () => {
  const law = parseCatalog(doc([entry]), base).laws[0]!;
  expect(downloadStatus(law, undefined)).toBe('none');
  expect(downloadStatus(law, { version: 1, sizeBytes: 1, md5: 'x', downloadedAt: 'd' })).toBe('update');
  expect(isDownloadValid(law, { sizeBytes: 10, md5: law.md5 })).toBe(true);
  expect(isDownloadValid(law, { sizeBytes: 9, md5: law.md5 })).toBe(false);
});

test('keeps one bookmark per page and round-trips user data', () => {
  const mark = { id: '1', lawId: 'a', page: 2, note: 'x', createdAt: 'd' };
  const data = upsertBookmark(upsertBookmark(emptyUserData(), mark), { ...mark, id: '2', note: 'y' });
  expect(data.bookmarks).toEqual([{ ...mark, id: '2', note: 'y' }]);
  expect(parseUserData(JSON.stringify(data))).toEqual(data);
  expect(parseUserData('broken')).toBeNull();
});
