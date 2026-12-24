import { Lang } from '@/types';
import { TRANSLATIONS } from '@/lib/i18n/translations';

/** "9시", "9 AM", "9時", "9点" for a KST hour (24 and later wrap to the next day). */
export function formatHour(lang: Lang, hour: number): string {
  const h = hour % 24;
  const v: Record<string, string | number> = { h, h12: h % 12 === 0 ? 12 : h % 12, ampm: h < 12 ? 'AM' : 'PM' };
  return (TRANSLATIONS[lang]['spot.hour'] ?? '{h}').replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
}
