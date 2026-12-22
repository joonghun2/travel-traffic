import { Lang } from '@/types';
import type { MeasuredSpot } from '@/data/measuredSpots';
import type { MeasuredCrowd } from '@/lib/measuredCrowd';
import type { WeatherHour } from '@/lib/seoulWeather';
import type { ForecastDay } from '@/lib/forecast';
import { TOP_TICKET_SLUG, klookSearchLink, spotTicket } from '@/lib/affiliate';
import { mrtLinkFor, tripHotelLink } from '@/lib/adpick';
import { dayLabel, kstToday, weekdayName } from '@/lib/kstDate';
import { adviceFor, nextVisitHours } from '@/lib/visitDay';

// Everything needed before a visit in one short box (src/data/measuredSpots.ts): quiet hour, quietest
// day, weather and one partner link that fits the place. The same text for people, search engines and AI assistants
// (never write something here, or in hidden markup, that only bots would see). Facts only.

interface Copy {
  title: string;
  hour: string;
  both: string;
  split: string;
  measured: string;
  day: string;
  dayValue: string;
  dow: string;
  dowValue: string;
  weather: string;
  sky: { rain: string; snow: string; dry: string };
  ticket: string;
  ticketLink: string;
  fee: string;
  free: string;
  tour: string;
  tourLink: string;
  hotel: string;
  hotelLink: string;
  ad: string;
}

const COPY: Record<Lang, Copy> = {
  ko: {
    title: '방문 전 한 번에 확인', hour: '한산한 시간', both: '평일·주말 모두 {a}대', split: '평일 {a}대 · 주말 {b}대', measured: '{days}일 실측 평균',
    day: '덜 붐비는 날', dayValue: '{date} (앞으로 7일 예측 중 최저 {rate})', dow: '덜 붐비는 요일', dowValue: '{dow} ({h1}~{h2}시대 실측 평균 {score})', weather: '날씨',
    sky: { rain: '비 예보', snow: '눈 예보', dry: '비·눈 예보 없음' }, ticket: '입장권', ticketLink: '마이리얼트립에서 종합이용권 가격 보기', fee: '관람료', free: '상설전시 무료 (3·6·9·12월 첫째 월요일은 휴실)', tour: '투어', tourLink: '마이리얼트립에서 서울 투어 보기', hotel: '숙소', hotelLink: '트립닷컴에서 제주 호텔 보기', ad: '광고',
  },
  en: {
    title: 'Before you go, at a glance', hour: 'Quiet time', both: 'Around {a}, weekdays and weekends', split: 'Around {a} on weekdays, {b} on weekends', measured: 'average of {days} measured days',
    day: 'Quieter day', dayValue: '{date} (lowest of the next 7 days, forecast {rate})', dow: 'Quieter day', dowValue: '{dow} (measured average {score}, {h1}:00-{h3}:00)', weather: 'Weather',
    sky: { rain: 'rain forecast', snow: 'snow forecast', dry: 'no rain or snow forecast' }, ticket: 'Tickets', ticketLink: 'See ticket prices on Klook', fee: 'Admission', free: 'Permanent galleries are free (closed on the first Monday of March, June, September and December)', tour: 'Tours', tourLink: 'See tours nearby on Klook', hotel: 'Hotels', hotelLink: 'See Seoul hotels on Trip.com', ad: 'Ad',
  },
  ja: {
    title: '行く前にまとめて確認', hour: '空いている時間', both: '平日・週末とも{a}台', split: '平日{a}台・週末{b}台', measured: '{days}日間の実測平均',
    day: '空いている日', dayValue: '{date}（今後7日間の予測で最も低い{rate}）', dow: '空いている曜日', dowValue: '{dow}（{h1}〜{h2}時台の実測平均{score}）', weather: '天気',
    sky: { rain: '雨の予報', snow: '雪の予報', dry: '雨・雪の予報なし' }, ticket: 'チケット', ticketLink: 'Klookで料金を見る', fee: '観覧料', free: '常設展示は無料（3・6・9・12月の第1月曜日は休室）', tour: 'ツアー', tourLink: 'Klookで周辺のツアーを見る', hotel: 'ホテル', hotelLink: 'Trip.comでソウルのホテルを見る', ad: '広告',
  },
  'zh-cn': {
    title: '出发前一次看清', hour: '人少的时段', both: '工作日和周末都是{a}时段', split: '工作日{a}时段 · 周末{b}时段', measured: '{days}天实测平均',
    day: '人较少的日子', dayValue: '{date}（未来7天预测最低，{rate}）', dow: '人较少的星期', dowValue: '{dow}（{h1}~{h2}点实测平均{score}）', weather: '天气',
    sky: { rain: '预报有雨', snow: '预报有雪', dry: '无雨雪预报' }, ticket: '门票', ticketLink: '在 Klook 查看门票价格', fee: '参观费', free: '常设展免费（3、6、9、12月的第一个周一闭馆）', tour: '行程', tourLink: '在 Klook 查看周边行程', hotel: '酒店', hotelLink: '在 Trip.com 查看首尔酒店', ad: '广告',
  },
  'zh-tw': {
    title: '出發前一次看清', hour: '人少的時段', both: '平日和週末都是{a}時段', split: '平日{a}時段 · 週末{b}時段', measured: '{days}天實測平均',
    day: '人較少的日子', dayValue: '{date}（未來7天預測最低，{rate}）', dow: '人較少的星期', dowValue: '{dow}（{h1}~{h2}點實測平均{score}）', weather: '天氣',
    sky: { rain: '預報有雨', snow: '預報有雪', dry: '無雨雪預報' }, ticket: '門票', ticketLink: '在 Klook 查看門票價格', fee: '參觀費', free: '常設展免費（3、6、9、12月的第一個週一休館）', tour: '行程', tourLink: '在 Klook 查看周邊行程', hotel: '飯店', hotelLink: '在 Trip.com 查看首爾飯店', ad: '廣告',
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

/** The partner link for the kind of place. Korean travellers at Gimpo mostly fly to Jeju, others arrive in Seoul. */
function offerFor(slug: string, kind: MeasuredSpot['kind'], lang: Lang, c: Copy) {
  const subId = `${slug}-summary`;
  if (kind === 'airport') return { label: c.hotel, text: c.hotelLink, href: tripHotelLink(lang === 'ko' ? 'jeju' : 'seoul', lang, 'cepsummarygimpo'), subId };
  if (kind === 'museum') return { label: c.tour, text: c.tourLink, href: lang === 'ko' ? mrtLinkFor(slug).href : klookSearchLink('National Museum of Korea', subId, lang), subId };
  const ticket = spotTicket(TOP_TICKET_SLUG, 'Lotte World Adventure ticket', lang, subId);
  return { label: c.ticket, text: c.ticketLink, href: ticket.href, subId: ticket.subId };
}

/** Weekday with the lowest measured average over the visiting hours. */
function quietestDow(usual: MeasuredCrowd['usual'], hours: number[]) {
  const avg = usual.map((day, dow) => {
    const s = hours.map((h) => day[h]).filter((v): v is number => v !== null);
    return { dow, score: s.length ? s.reduce((a, b) => a + b, 0) / s.length : Infinity };
  });
  const min = avg.reduce((m, d) => (d.score < m.score ? d : m));
  return { dow: min.dow, score: Math.round(min.score) };
}

export default function VisitSummary({ lang, slug, spot, measured, weather, days, formatHour }: {
  lang: Lang;
  slug: string;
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
  const offer = offerFor(slug, spot.kind, lang, c);
  const dow = quietestDow(measured.usual, spot.advice);
  const lastHour = spot.advice[spot.advice.length - 1];

  const rows: [string, string][] = [
    [c.hour, `${fill(a === b ? c.both : c.split, { a: formatHour(a), b: formatHour(b) })} (${fill(c.measured, { days: measured.days })})`],
    ...(best ? [[c.day, fill(c.dayValue, { date: dayLabel(lang, best.date), rate: best.rate })] as [string, string]] : []),
    // No daily forecast for this place: name the weekday that is usually quietest.
    ...(days ? [] : [[c.dow, fill(c.dowValue, { dow: weekdayName(lang, dow.dow), score: dow.score, h1: spot.advice[0], h2: lastHour, h3: lastHour + 1 })] as [string, string]]),
    ...(hours.length ? [[c.weather, `${dayLabel(lang, hours[0].date)} · ${Math.min(...temps)}~${Math.max(...temps)}°C · ${sky}`] as [string, string]] : []),
    ...(spot.kind === 'museum' ? [[c.fee, c.free] as [string, string]] : []),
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
        <dt className="font-semibold text-gray-500 dark:text-gray-400">{offer.label}</dt>
        <dd>
          <a
            href={offer.href}
            data-sub-id={lang === 'ko' ? offer.subId : undefined}
            target="_blank"
            rel="sponsored noopener noreferrer"
            suppressHydrationWarning
            className="font-semibold text-violet-700 dark:text-violet-300 underline underline-offset-2"
          >
            {offer.text} ↗
          </a>{' '}
          <span className="text-[11px] text-gray-500 dark:text-gray-400">{c.ad}</span>
        </dd>
      </dl>
    </section>
  );
}
