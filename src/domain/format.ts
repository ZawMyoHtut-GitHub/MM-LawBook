const DIGITS = '၀၁၂၃၄၅၆၇၈၉';

export const toMyanmarDigits = (value: number | string): string =>
  String(value).replace(/\d/g, (d) => DIGITS[Number(d)] ?? d);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
