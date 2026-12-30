import type { Law } from './types';

const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

/** Makes search ignore case, spacing, zero-width characters and digit script. */
export function normalize(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200b\u200c\u200d\s]/g, '')
    .replace(/[၀-၉]/g, (digit) => String(MYANMAR_DIGITS.indexOf(digit)));
}

export function filterLaws(laws: Law[], query: string, categoryId: string | null): Law[] {
  const needle = normalize(query);
  return laws.filter(
    (law) =>
      (categoryId === null || law.categoryId === categoryId) &&
      (needle === '' || normalize(`${law.titleMm}|${law.titleEn}|${law.year}|${law.lawNumber}`).includes(needle)),
  );
}
