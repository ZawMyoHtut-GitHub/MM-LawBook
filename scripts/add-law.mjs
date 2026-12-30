// Adds or updates one law PDF in content/catalog.json.
// Usage: node scripts/add-law.mjs <file.pdf> --id penal-code --title-mm "..." --category criminal --year 1861
//        [--title-en "..."] [--number "..."] [--url https://...release-asset.pdf] [--sample]
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = resolve(fileURLToPath(import.meta.url), '../..');
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    id: { type: 'string' },
    'title-mm': { type: 'string' },
    'title-en': { type: 'string', default: '' },
    category: { type: 'string' },
    year: { type: 'string' },
    number: { type: 'string', default: '' },
    url: { type: 'string' },
    sample: { type: 'boolean', default: false },
  },
});

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const [source] = positionals;
const { id, category, url } = values;
const titleMm = values['title-mm'];
const year = Number(values.year);
if (!source || !id || !titleMm || !category || !Number.isInteger(year)) {
  fail('Required: <file.pdf> --id --title-mm --category --year');
}
if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(id)) fail('--id: use a-z, 0-9 and "-" only');
if (url && !url.startsWith('https://')) fail('--url must start with https://');

const bytes = readFileSync(source);
if (!bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) fail('Not a PDF file');
if (!url && bytes.length >= 100 * 1024 * 1024) fail('Over 100 MB: upload it to a GitHub Release and pass --url');

const catalogPath = resolve(root, 'content/catalog.json');
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
if (!catalog.categories.some((c) => c.id === category)) {
  fail(`Unknown category. Use one of: ${catalog.categories.map((c) => c.id).join(', ')}`);
}

const md5 = createHash('md5').update(bytes).digest('hex');
const previous = catalog.laws.find((law) => law.id === id);
const version = !previous ? 1 : previous.md5 === md5 ? previous.version : previous.version + 1;

let location = url;
if (!location) {
  location = `pdf/${id}.v${version}.pdf`;
  mkdirSync(resolve(root, 'content/pdf'), { recursive: true });
  copyFileSync(source, resolve(root, 'content', location));
}

const entry = {
  id,
  titleMm,
  titleEn: values['title-en'],
  categoryId: category,
  year,
  lawNumber: values.number,
  url: location,
  sizeBytes: bytes.length,
  md5,
  version,
  isSample: values.sample,
};
catalog.laws = [...catalog.laws.filter((law) => law.id !== id), entry];
catalog.updatedAt = new Date().toISOString();
writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Saved ${id} v${version}. Commit content/ and push to publish.`);
