import { tripLink } from '@/lib/adpick';
import { klookActivityLink } from '@/lib/affiliate';
import { MRT } from '@/lib/myrealtrip';

// Booking links for the Japan theme-park pages (checked 2026-12-24): Klook park tickets and USJ Express in Korean
// (all through Travelpayouts), MyRealTrip Japan eSIM, Trip.com hotels and flights from Korea. data-sub-id feeds the GA affiliate_click event.

type Row = { icon: string; title: string; sub: string; href: string; subId: string; image?: string; badge?: string };

const trip = (url: string, sub1: string) => tripLink(url, 'ko', sub1);

const KLOOK = {
  usjTicket: '46604-universal-studios-japan-e-ticket-osaka-qr-code-direct-entry',
  usjExpress: '3407-universal-studios-japan-express-pass-osaka',
  tokyoDisney: '695-tokyo-disney-resort-1-day-pass-tokyo',
};

// Pictures from each Klook product page. The Express page leads with the same poster as the ticket, so it uses that page's second one.
const klookPhoto = (id: string) => `https://res.klook.com/image/upload/w_600,h_315,c_fill,q_65/activities/${id}.jpg`;
const PHOTO = {
  usjTicket: klookPhoto('xeuhii4keal2fwbyovbo'),
  usjExpress: klookPhoto('bhr09aytte8ftq1fqazu'),
  tokyoDisney: klookPhoto('hoo92psxybodfjagbdhu'),
};

// USJ's two-for-one day ticket on Klook: visits 2027-01-01 to 02-28, two tickets per booking. The first deploy after that drops it.
const USJ_TWO_FOR_ONE = Date.now() < Date.parse('2027-03-01T00:00:00+09:00');

const usjTicket = (subId: string): Row => ({
  icon: '🎟️',
  title: USJ_TWO_FOR_ONE ? 'USJ 입장권 1+1 행사' : 'USJ 1일 입장권',
  sub: USJ_TWO_FOR_ONE ? '2027년 1~2월 방문, 2장 묶음 · 날짜별 가격 확인 (Klook)' : '날짜별 가격 확인 (Klook)',
  badge: USJ_TWO_FOR_ONE ? '1+1' : undefined,
  href: klookActivityLink(KLOOK.usjTicket, 'ko', subId),
  subId,
  image: PHOTO.usjTicket,
});

const disneyTicket = (subId: string): Row => ({
  icon: '🏰',
  title: '도쿄 디즈니랜드·디즈니씨 입장권',
  sub: '파크 골라서 날짜별 가격 확인 (Klook)',
  href: klookActivityLink(KLOOK.tokyoDisney, 'ko', subId),
  subId,
  image: PHOTO.tokyoDisney,
});

const HOTELS = {
  osaka: 'https://www.trip.com/hotels/list?city=219&display=Osaka&optionId=219&optionType=City&optionName=Osaka',
  tokyo: 'https://www.trip.com/hotels/list?city=228&display=Tokyo&optionId=228&optionType=City&optionName=Tokyo',
};

const FLIGHTS = {
  osaka: { seoul: 'https://www.trip.com/flights/seoul-to-osaka/airfares-sel-osa/', busan: 'https://www.trip.com/flights/busan-to-osaka/airfares-pus-osa/' },
  tokyo: { seoul: 'https://www.trip.com/flights/seoul-to-tokyo/airfares-sel-tyo/', busan: 'https://www.trip.com/flights/busan-to-tokyo/airfares-pus-tyo/' },
};

export type JapanTrip = 'usj' | 'tokyo-disney';

/** The booking schema.org action for the park's main ticket, for the page's structured data. */
export function japanTicketAction(page: JapanTrip) {
  const activity = page === 'usj' ? KLOOK.usjTicket : KLOOK.tokyoDisney;
  return {
    '@type': 'ReserveAction',
    target: { '@type': 'EntryPoint', urlTemplate: klookActivityLink(activity, 'ko', `agent-japan-${page}`) },
    provider: { '@type': 'Organization', name: 'Klook', url: 'https://www.klook.com' },
  };
}

function rows(page: JapanTrip): Row[] {
  if (page === 'usj') {
    return [
      { icon: '⚡', title: 'USJ 익스프레스 패스', sub: '줄 서는 시간 줄이기 · 입장권은 따로 필요 (Klook)', href: klookActivityLink(KLOOK.usjExpress, 'ko', 'japan-usj-express'), subId: 'japan-usj-express', image: PHOTO.usjExpress },
      usjTicket('japan-usj-ticket'),
      { icon: '🏨', title: '오사카 숙소 보기', sub: 'Trip.com 오사카 호텔 최저가', href: trip(HOTELS.osaka, 'cepjapanhotel'), subId: 'japan-usj-hotel' },
      { icon: '✈️', title: '서울 → 오사카 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.osaka.seoul, 'cepjapanflight'), subId: 'japan-usj-flight-seoul' },
      { icon: '✈️', title: '부산 → 오사카 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.osaka.busan, 'cepjapanflight'), subId: 'japan-usj-flight-busan' },
      { icon: '📶', title: '일본 이심 (eSIM)', sub: '유심 교체 없이 QR로 설치 (마이리얼트립)', href: MRT.japanEsim.href, subId: `mrt-${MRT.japanEsim.id}-japan-usj-esim` },
    ];
  }
  return [
    disneyTicket('japan-disney-ticket'),
    { icon: '🏨', title: '도쿄 숙소 보기', sub: 'Trip.com 도쿄 호텔 최저가', href: trip(HOTELS.tokyo, 'cepjapanhotel'), subId: 'japan-disney-hotel' },
    { icon: '✈️', title: '서울 → 도쿄 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.tokyo.seoul, 'cepjapanflight'), subId: 'japan-disney-flight-seoul' },
    { icon: '✈️', title: '부산 → 도쿄 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.tokyo.busan, 'cepjapanflight'), subId: 'japan-disney-flight-busan' },
    { icon: '📶', title: '일본 이심 (eSIM)', sub: '유심 교체 없이 QR로 설치 (마이리얼트립)', href: MRT.japanEsim.href, subId: `mrt-${MRT.japanEsim.id}-japan-disney-esim` },
  ];
}

/** Japan ticket rows for other pages (the Seoul Lotte World page); `prefix` tells the page apart in the click stats. */
export function japanTicketAds(prefix: string): Row[] {
  return [usjTicket(`${prefix}-usj`), disneyTicket(`${prefix}-disney`)];
}

/** One ad link: a picture banner when the product has a picture, otherwise a plain row. */
export function JapanAdLink({ row: r }: { row: Row }) {
  return (
    <a
      href={r.href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      data-sub-id={r.subId}
      className="block overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
      suppressHydrationWarning
    >
      {r.image && (
        <span className="relative block">
          {/* Plain img: straight from Klook's CDN, no Vercel image optimisation. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.image} alt="" width={600} height={315} loading="lazy" className="w-full h-auto bg-gray-100 dark:bg-gray-800" />
          {r.badge && <span className="absolute left-3 top-3 px-3 py-1 rounded-full bg-red-600 text-white text-sm font-black shadow">{r.badge}</span>}
        </span>
      )}
      <span className="flex items-center justify-between gap-3 p-3">
        <span className="break-keep">
          <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">
            {r.icon} {r.title}
          </span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">{r.sub}</span>
        </span>
        <span className="text-gray-400" aria-hidden="true">↗</span>
      </span>
    </a>
  );
}

export default function JapanBooking({ page }: { page: JapanTrip }) {
  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs space-y-2">
      <h2 className="flex items-center justify-between text-base font-bold text-gray-900 dark:text-white">
        <span>여행 준비</span>
        <span className="text-[11px] font-normal text-gray-400">광고</span>
      </h2>
      {rows(page).map((r) => <JapanAdLink key={r.subId} row={r} />)}
    </section>
  );
}
