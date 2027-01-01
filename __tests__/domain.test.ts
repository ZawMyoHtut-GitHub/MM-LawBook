import { parseCatalog, resolvePdfUrl } from '../src/domain/catalog';
import { downloadStatus, emptyUserData, isDownloadValid, newLaws, upsertBookmark } from '../src/domain/library';
import { filterLaws } from '../src/domain/search';
import { parseUserData } from '../src/domain/userData';
import { formError, upsertLaw } from '../src/domain/upload';
import { AppError, userMessage } from '../src/domain/errors';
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

const form = { titleMm: ' ဥပဒေ ', titleEn: '', categoryId: 'civil', year: '၂၀၁၆', lawNumber: '' };
const pdf = { url: 'https://f001.backblazeb2.com/file/b/a.pdf', sizeBytes: 10, md5: 'b'.repeat(32) };

test('publishing adds or replaces one law and keeps the others', () => {
  const before = { ...doc([entry, { ...entry, id: 'keep' }]), note: 'x' };
  const after = upsertLaw(before, 'a', form, pdf, 'now');
  const parsed = parseCatalog(after, base);
  expect(parsed.laws.map((l) => l.id)).toEqual(['keep', 'a']);
  expect(parsed.laws[1]).toMatchObject({ version: 3, year: 2016, titleMm: 'ဥပဒေ', url: pdf.url });
  expect(after.note).toBe('x');
  expect(parseCatalog(upsertLaw(after, 'a', form, pdf, 'later'), base).laws[1]?.version).toBe(3);
  expect(parseCatalog(upsertLaw(before, 'new', form, pdf, 'now'), base).laws[2]?.version).toBe(1);
  expect(() => upsertLaw({}, 'a', form, pdf, 'now')).toThrow();
});

test('validates the upload form', () => {
  expect(formError(form)).toBeNull();
  expect(formError({ ...form, year: '16' })).not.toBeNull();
  expect(formError({ ...form, titleMm: ' ' })).not.toBeNull();
});

test('never shows paths or addresses from technical errors', () => {
  const shown = userMessage(new Error('Unable to download https://api.github.com/x to file:///data/a.pdf: 404'));
  expect(shown).toBe('ဖိုင် မတွေ့ပါ။');
  expect(userMessage(new Error('open failed /data/user/0/a.pdf'))).not.toContain('/');
  expect(userMessage(new AppError('စာ'))).toBe('စာ');
});

test('offers only new or updated laws that are not on the device', () => {
  const previous = parseCatalog(doc([{ ...entry, version: 1 }]), base);
  const next = parseCatalog(doc([entry, { ...entry, id: 'b' }]), base);
  expect(newLaws(previous, next, {}).map((l) => l.id)).toEqual(['a', 'b']);
  expect(newLaws(next, next, {})).toEqual([]);
  const record = { version: 2, sizeBytes: 10, md5: entry.md5, downloadedAt: 'd' };
  expect(newLaws(previous, next, { a: record }).map((l) => l.id)).toEqual(['b']);
});
