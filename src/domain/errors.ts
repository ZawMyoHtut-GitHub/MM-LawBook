/** An error whose message is written for the person using the app. */
export class AppError extends Error {}

const GENERIC = 'မအောင်မြင်ပါ။ အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပါ။';

/** Technical errors may hold file paths or addresses, so their text is never shown. */
export function userMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  const text = error instanceof Error ? error.message : '';
  if (/\b404\b/.test(text)) return 'ဖိုင် မတွေ့ပါ။';
  if (/\b(401|403)\b/.test(text)) return 'ခွင့်ပြုချက် မရှိပါ။ ဆက်တင်တွင် token ကို စစ်ပါ။';
  if (/ENOSPC|no space/i.test(text)) return 'ဖုန်းနေရာ မလုံလောက်ပါ။';
  return GENERIC;
}
