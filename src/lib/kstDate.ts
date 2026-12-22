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

const LONG_DOW: Record<Lang, string[]> = {
  ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ja: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
  'zh-cn': DOW['zh-cn'],
  'zh-tw': DOW['zh-tw'],
};

/** Full weekday name, 0 = Sunday. */
export const weekdayName = (lang: Lang, dow: number) => LONG_DOW[lang][dow];

/** Short date with weekday, e.g. "12월 23일 수", "Wed, Dec 23". */
export function dayLabel(lang: Lang, ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dow = DOW[lang][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  if (lang === 'ko') return `${m}월 ${d}일 ${dow}`;
  if (lang === 'en') return `${dow}, ${MONTHS[m - 1]} ${d}`;
  return lang === 'ja' ? `${m}月${d}日・${dow}` : `${m}月${d}日 ${dow}`;
}
