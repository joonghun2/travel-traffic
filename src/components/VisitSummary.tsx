import { Lang } from '@/types';
import type { MeasuredSpot } from '@/data/measuredSpots';
import type { MeasuredCrowd } from '@/lib/measuredCrowd';
import type { WeatherHour } from '@/lib/seoulWeather';
import type { ForecastDay } from '@/lib/forecast';
import { TOP_TICKET_SLUG, spotTicket } from '@/lib/affiliate';
import { dayLabel, kstToday } from '@/lib/kstDate';
import { adviceFor, nextVisitHours } from '@/lib/visitDay';

// Everything needed before a Lotte World visit in one short box: quiet hour, quietest day this week,
// weather and where the ticket is sold. The same text for people, search engines and AI assistants
// (never write something here, or in hidden markup, that only bots would see). Facts only.

interface Copy {
  title: string;
  hour: string;
  both: string;
  split: string;
  measured: string;
  day: string;
  dayValue: string;
  weather: string;
  sky: { rain: string; snow: string; dry: string };
  ticket: string;
  ticketLink: string;
  ad: string;
}

const COPY: Record<Lang, Copy> = {
  ko: {
    title: '방문 전 한 번에 확인', hour: '한산한 시간', both: '평일·주말 모두 {a}대', split: '평일 {a}대 · 주말 {b}대', measured: '{days}일 실측 평균',
    day: '덜 붐비는 날', dayValue: '{date} (앞으로 7일 예측 중 최저 {rate})', weather: '날씨',
    sky: { rain: '비 예보', snow: '눈 예보', dry: '비·눈 예보 없음' }, ticket: '입장권', ticketLink: '마이리얼트립에서 종합이용권 가격 보기', ad: '광고',
  },
  en: {
    title: 'Before you go, at a glance', hour: 'Quiet time', both: 'Around {a}, weekdays and weekends', split: 'Around {a} on weekdays, {b} on weekends', measured: 'average of {days} measured days',
    day: 'Quieter day', dayValue: '{date} (lowest of the next 7 days, forecast {rate})', weather: 'Weather',
    sky: { rain: 'rain forecast', snow: 'snow forecast', dry: 'no rain or snow forecast' }, ticket: 'Tickets', ticketLink: 'See ticket prices on Klook', ad: 'Ad',
  },
  ja: {
    title: '行く前にまとめて確認', hour: '空いている時間', both: '平日・週末とも{a}台', split: '平日{a}台・週末{b}台', measured: '{days}日間の実測平均',
    day: '空いている日', dayValue: '{date}（今後7日間の予測で最も低い{rate}）', weather: '天気',
    sky: { rain: '雨の予報', snow: '雪の予報', dry: '雨・雪の予報なし' }, ticket: 'チケット', ticketLink: 'Klookで料金を見る', ad: '広告',
  },
  'zh-cn': {
    title: '出发前一次看清', hour: '人少的时段', both: '工作日和周末都是{a}时段', split: '工作日{a}时段 · 周末{b}时段', measured: '{days}天实测平均',
    day: '人较少的日子', dayValue: '{date}（未来7天预测最低，{rate}）', weather: '天气',
    sky: { rain: '预报有雨', snow: '预报有雪', dry: '无雨雪预报' }, ticket: '门票', ticketLink: '在 Klook 查看门票价格', ad: '广告',
  },
  'zh-tw': {
    title: '出發前一次看清', hour: '人少的時段', both: '平日和週末都是{a}時段', split: '平日{a}時段 · 週末{b}時段', measured: '{days}天實測平均',
    day: '人較少的日子', dayValue: '{date}（未來7天預測最低，{rate}）', weather: '天氣',
    sky: { rain: '預報有雨', snow: '預報有雪', dry: '無雨雪預報' }, ticket: '門票', ticketLink: '在 Klook 查看門票價格', ad: '廣告',
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export default function VisitSummary({ lang, spot, measured, weather, days, formatHour }: {
  lang: Lang;
  spot: MeasuredSpot;
  measured: MeasuredCrowd;
  weather: WeatherHour[] | null;
  days: ForecastDay[] | null;
  formatHour: (hour: number) => string;
}) {
  const c = COPY[lang];
  const a = measured.weekday.quiet.hour;
  const b = measured.weekend.quiet.hour;
  const upcoming = (days ?? []).filter((d) => d.date > kstToday()).slice(0, 7);
  const best = upcoming.length === 7 ? upcoming.reduce((min, d) => (d.rate < min.rate ? d : min)) : null;
  const hours = weather ? nextVisitHours(weather, spot) : [];
  const temps = hours.map((h) => h.temp);
  const advice = hours.length ? adviceFor(hours) : null;
  const sky = advice === 'rain' || advice === 'snow' ? c.sky[advice] : c.sky.dry;
  const ticket = spotTicket(TOP_TICKET_SLUG, 'Lotte World Adventure ticket', lang, `${TOP_TICKET_SLUG}-summary`);

  const rows: [string, string][] = [
    [c.hour, `${fill(a === b ? c.both : c.split, { a: formatHour(a), b: formatHour(b) })} (${fill(c.measured, { days: measured.days })})`],
    ...(best ? [[c.day, fill(c.dayValue, { date: dayLabel(lang, best.date), rate: best.rate })] as [string, string]] : []),
    ...(hours.length ? [[c.weather, `${dayLabel(lang, hours[0].date)} · ${Math.min(...temps)}~${Math.max(...temps)}°C · ${sky}`] as [string, string]] : []),
  ];

  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs">
      <h2 className="text-base font-bold text-gray-900 dark:text-white">{c.title}</h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-semibold text-gray-500 dark:text-gray-400">{k}</dt>
            <dd className="text-gray-900 dark:text-white">{v}</dd>
          </div>
        ))}
        <dt className="font-semibold text-gray-500 dark:text-gray-400">{c.ticket}</dt>
        <dd>
          <a
            href={ticket.href}
            data-sub-id={lang === 'ko' ? ticket.subId : undefined}
            target="_blank"
            rel="sponsored noopener noreferrer"
            suppressHydrationWarning
            className="font-semibold text-violet-700 dark:text-violet-300 underline underline-offset-2"
          >
            {c.ticketLink} ↗
          </a>{' '}
          <span className="text-[11px] text-gray-500 dark:text-gray-400">{c.ad}</span>
        </dd>
      </dl>
    </section>
  );
}
