import { Lang } from '@/types';

const DOW: Record<Lang, string[]> = {
  ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ja: ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'],
  'zh-cn': ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
  'zh-tw': ['週日', '週一', '週二', '週三', '週四', '週五', '週六'],
};

const COPY: Record<Lang, { less: string; same: string; more: string; usual: string }> = {
  ko: { less: '평소보다 여유로워요', same: '평소와 비슷해요', more: '평소보다 붐벼요', usual: '{dow} {h}시 평균 {score}' },
  en: { less: 'Quieter than usual', same: 'About the same as usual', more: 'Busier than usual', usual: '{dow} {h}:00 average {score}' },
  ja: { less: 'いつもより空いています', same: 'いつもと同じくらいです', more: 'いつもより混んでいます', usual: '{dow}{h}時の平均 {score}' },
  'zh-cn': { less: '比平时人少', same: '和平时差不多', more: '比平时人多', usual: '{dow}{h}点平均 {score}' },
  'zh-tw': { less: '比平時人少', same: '和平時差不多', more: '比平時人多', usual: '{dow}{h}點平均 {score}' },
};

/** The live score against our measured average for the same weekday and hour. */
export default function UsualLine({ lang, score, at, usual }: { lang: Lang; score: number; at: string; usual: (number | null)[][] }) {
  const dow = new Date(`${at.slice(0, 10)}T00:00:00Z`).getUTCDay();
  const h = Number(at.slice(11, 13));
  const avg = usual[dow]?.[h];
  if (avg == null) return null;
  const c = COPY[lang];
  const verdict = score <= avg - 5 ? c.less : score >= avg + 5 ? c.more : c.same;
  return (
    <p className="mt-3 text-sm text-gray-700 dark:text-gray-200">
      <strong className="font-bold">{verdict}</strong>{' '}
      <span className="text-gray-500 dark:text-gray-400">
        ({c.usual.replace('{dow}', DOW[lang][dow]).replace('{h}', String(h)).replace('{score}', String(avg))})
      </span>
    </p>
  );
}
