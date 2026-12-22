import { Lang } from '@/types';

/** Today's date in Korea, YYYY-MM-DD. */
export const kstToday = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

const DOW: Record<Lang, string[]> = {
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ja: ['日', '月', '火', '水', '木', '金', '土'],
  'zh-cn': ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
  'zh-tw': ['週日', '週一', '週二', '週三', '週四', '週五', '週六'],
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Short date with weekday, e.g. "12월 23일 수", "Wed, Dec 23". */
export function dayLabel(lang: Lang, ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dow = DOW[lang][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  if (lang === 'ko') return `${m}월 ${d}일 ${dow}`;
  if (lang === 'en') return `${dow}, ${MONTHS[m - 1]} ${d}`;
  return lang === 'ja' ? `${m}月${d}日・${dow}` : `${m}月${d}日 ${dow}`;
}
