import { Lang } from '@/types';
import { MeasuredCrowd, OPEN_HOURS } from '@/lib/measuredCrowd';

// Measured weekday x hour table for Lotte World, in plain text cells so search engines and AI assistants
// can read and quote it. Replaces the estimated hourly bars where records exist.

interface Copy {
  title: string;
  weekday: string;
  weekend: string;
  line: string;
  caption: string;
  hour: string;
  shade: string;
  record: string;
  basis: string;
  scope: string;
  dow: string[];
}

const COPY: Record<Lang, Copy> = {
  ko: {
    title: '롯데월드 요일·시간별 실제 혼잡도',
    weekday: '평일',
    weekend: '주말',
    line: '{quiet}대가 가장 덜 붐비고(평균 {q}), {busy}에 가장 붐벼요(평균 {b}).',
    caption: '요일과 시간별 평균 혼잡도 점수 (0~100)',
    hour: '시',
    shade: '색이 진할수록 붐벼요. 점수는 0~100이에요.',
    record: '기록한 날 중 가장 붐빈 날은 {date}이었어요(10~21시대 평균 {score}).',
    basis: '{from}~{to}, {days}일 동안 약 10분마다 직접 기록한 {samples}건의 평균이에요. 출처: 서울시 실시간 인구데이터(공공누리 제1유형).',
    scope: '롯데월드 안 인원이 아니라 주변 지역(잠실 관광특구)의 혼잡도예요.',
    dow: ['일', '월', '화', '수', '목', '금', '토'],
  },
  en: {
    title: 'Lotte World crowds by day and hour (measured)',
    weekday: 'Weekdays',
    weekend: 'Weekends',
    line: 'least crowded in the {quiet} hour (average {q}), busiest {busy} (average {b}).',
    caption: 'Average crowd score (0-100) by day of the week and hour',
    hour: '',
    shade: 'Darker means busier. Scores run from 0 to 100.',
    record: 'The busiest day on record was {date} (average {score}, 10:00-22:00).',
    basis: 'Average of {samples} readings we recorded about every 10 minutes over {days} days, {from} to {to}. Source: Seoul Metropolitan Government real-time population data (KOGL Type 1).',
    scope: 'This is the crowd level of the area around the park (Jamsil Special Tourist Zone), not the number of people inside.',
    dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  ja: {
    title: 'ロッテワールドの曜日・時間別の混雑度（実測）',
    weekday: '平日',
    weekend: '週末',
    line: '{quiet}台が最も空いていて（平均{q}）、{busy}が最も混みます（平均{b}）。',
    caption: '曜日・時間別の平均混雑スコア（0〜100）',
    hour: '時',
    shade: '色が濃いほど混雑。スコアは0〜100です。',
    record: '記録した中で最も混んだ日は{date}でした（10〜21時台の平均{score}）。',
    basis: '{from}〜{to}の{days}日間、約10分ごとに記録した{samples}件の平均です。出典：ソウル特別市 リアルタイム人口データ（公共ヌリ第1類型）。',
    scope: '園内の人数ではなく、周辺エリア（蚕室観光特区）の混雑度です。',
    dow: ['日', '月', '火', '水', '木', '金', '土'],
  },
  'zh-cn': {
    title: '乐天世界各星期·时段实测拥挤度',
    weekday: '工作日',
    weekend: '周末',
    line: '{quiet}时段人最少（平均{q}），{busy}最拥挤（平均{b}）。',
    caption: '按星期和时段的平均拥挤度（0~100）',
    hour: '点',
    shade: '颜色越深越拥挤，分数为0~100。',
    record: '有记录以来最拥挤的一天是{date}（10~21点时段平均{score}）。',
    basis: '{from}~{to}共{days}天，约每10分钟记录一次，{samples}条数据的平均值。来源：首尔特别市实时人口数据（公共Nuri第1类型）。',
    scope: '这是周边区域（蚕室观光特区）的拥挤度，不是园内人数。',
    dow: ['日', '一', '二', '三', '四', '五', '六'],
  },
  'zh-tw': {
    title: '樂天世界各星期·時段實測擁擠度',
    weekday: '平日',
    weekend: '週末',
    line: '{quiet}時段人最少（平均{q}），{busy}最擁擠（平均{b}）。',
    caption: '依星期和時段的平均擁擠度（0~100）',
    hour: '點',
    shade: '顏色越深越擁擠，分數為0~100。',
    record: '有紀錄以來最擁擠的一天是{date}（10~21點時段平均{score}）。',
    basis: '{from}~{to}共{days}天，約每10分鐘記錄一次，{samples}筆資料的平均值。來源：首爾特別市即時人口資料（公共Nuri第1類型）。',
    scope: '這是周邊區域（蠶室觀光特區）的擁擠度，不是園內人數。',
    dow: ['日', '一', '二', '三', '四', '五', '六'],
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export default function MeasuredCrowdCard({ lang, data, formatHour }: { lang: Lang; data: MeasuredCrowd; formatHour: (hour: number) => string }) {
  const c = COPY[lang];
  const cells = data.usual.flatMap((row) => OPEN_HOURS.map((h) => row[h])).filter((s): s is number => s !== null);
  const min = Math.min(...cells);
  const span = Math.max(1, Math.max(...cells) - min);
  const date = (ymd: string) => {
    const [y, m, d] = ymd.split('-').map(Number);
    const dow = c.dow[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    if (lang === 'en') return `${dow} ${ymd}`;
    return lang === 'ko' ? `${m}월 ${d}일(${dow})` : `${m}月${d}日（${dow}）`;
  };
  const line = (p: MeasuredCrowd['weekday']) =>
    fill(c.line, { quiet: formatHour(p.quiet.hour), q: p.quiet.score, busy: `${formatHour(p.busy.hour)}–${formatHour(p.busy.hour + 3)}`, b: p.busy.score });

  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs space-y-3">
      <h2 className="text-base font-bold text-gray-900 dark:text-white">{c.title}</h2>
      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-200">
        <li><strong>{c.weekday}</strong>: {line(data.weekday)}</li>
        <li><strong>{c.weekend}</strong>: {line(data.weekend)}</li>
      </ul>
      <table className="w-full table-fixed border-separate border-spacing-[2px] text-center text-[11px] tabular-nums">
        <caption className="sr-only">{c.caption}</caption>
        <thead>
          <tr className="text-gray-500 dark:text-gray-400">
            <th scope="col" className="w-7 font-semibold">{c.hour}</th>
            {OPEN_HOURS.map((h) => <th key={h} scope="col" className="font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4, 5, 6, 0].map((dow) => (
            <tr key={dow}>
              <th scope="row" className="font-bold text-gray-700 dark:text-gray-200">{c.dow[dow]}</th>
              {OPEN_HOURS.map((h) => {
                const s = data.usual[dow][h];
                return (
                  <td
                    key={h}
                    className="h-7 rounded-md font-semibold text-gray-900 dark:text-white"
                    style={s === null ? undefined : { backgroundColor: `rgba(249,115,22,${(0.08 + 0.52 * ((s - min) / span)).toFixed(2)})` }}
                  >
                    {s ?? '–'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-gray-600 dark:text-gray-300">{c.shade} {fill(c.record, { date: date(data.busiestDay.date), score: data.busiestDay.score })}</p>
      <p className="text-[11px] text-gray-500 dark:text-gray-400">
        {c.scope} {fill(c.basis, { from: data.from, to: data.to, days: data.days, samples: data.samples.toLocaleString('en-US') })}
      </p>
    </section>
  );
}
