import { TRIP } from '@/lib/adpick';
import { airaloJapanLink, klookActivityLink } from '@/lib/affiliate';

// Booking links for the Japan theme-park pages (all checked 2026-12-15): Klook tickets in Korean,
// Trip.com hotels and flights from Korea in Korean, Airalo Japan eSIM. data-sub-id feeds the GA affiliate_click event.

type Row = { icon: string; title: string; sub: string; href: string; subId: string };

const trip = (url: string, sub1: string) => `${url}${url.includes('?') ? '&' : '?'}locale=ko-KR&${TRIP}&trip_sub1=${sub1}`;

const KLOOK = {
  usjTicket: '46604-universal-studios-japan-e-ticket-osaka-qr-code-direct-entry',
  usjExpress: '3407-universal-studios-japan-express-pass-osaka',
  tokyoDisney: '695-tokyo-disney-resort-1-day-pass-tokyo',
};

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
  const href = klookActivityLink(page === 'usj' ? KLOOK.usjTicket : KLOOK.tokyoDisney, 'ko', `agent-japan-${page}`);
  return {
    '@type': 'ReserveAction',
    target: { '@type': 'EntryPoint', urlTemplate: href },
    provider: { '@type': 'Organization', name: 'Klook', url: 'https://www.klook.com' },
  };
}

function rows(page: JapanTrip): Row[] {
  if (page === 'usj') {
    return [
      { icon: '🎟️', title: 'USJ 스튜디오 패스 (입장권)', sub: '날짜별 가격 확인 · QR로 바로 입장 (Klook)', href: klookActivityLink(KLOOK.usjTicket, 'ko', 'japan-usj-ticket'), subId: 'japan-usj-ticket' },
      { icon: '⚡', title: 'USJ 익스프레스 패스', sub: '줄 서는 시간 줄이기 · 입장권은 따로 필요 (Klook)', href: klookActivityLink(KLOOK.usjExpress, 'ko', 'japan-usj-express'), subId: 'japan-usj-express' },
      { icon: '🏨', title: '오사카 숙소 보기', sub: 'Trip.com 오사카 호텔 최저가', href: trip(HOTELS.osaka, 'cepjapanhotel'), subId: 'japan-usj-hotel' },
      { icon: '✈️', title: '서울 → 오사카 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.osaka.seoul, 'cepjapanflight'), subId: 'japan-usj-flight-seoul' },
      { icon: '✈️', title: '부산 → 오사카 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.osaka.busan, 'cepjapanflight'), subId: 'japan-usj-flight-busan' },
      { icon: '📶', title: '일본 eSIM', sub: '도착하자마자 데이터 사용 (Airalo)', href: airaloJapanLink('japan-usj-esim'), subId: 'japan-usj-esim' },
    ];
  }
  return [
    { icon: '🎟️', title: '도쿄 디즈니랜드·디즈니씨 입장권', sub: '날짜별 가격 확인 · 파크마다 티켓 따로 (Klook)', href: klookActivityLink(KLOOK.tokyoDisney, 'ko', 'japan-disney-ticket'), subId: 'japan-disney-ticket' },
    { icon: '🏨', title: '도쿄 숙소 보기', sub: 'Trip.com 도쿄 호텔 최저가', href: trip(HOTELS.tokyo, 'cepjapanhotel'), subId: 'japan-disney-hotel' },
    { icon: '✈️', title: '서울 → 도쿄 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.tokyo.seoul, 'cepjapanflight'), subId: 'japan-disney-flight-seoul' },
    { icon: '✈️', title: '부산 → 도쿄 항공권', sub: 'Trip.com 최저가 비교', href: trip(FLIGHTS.tokyo.busan, 'cepjapanflight'), subId: 'japan-disney-flight-busan' },
    { icon: '📶', title: '일본 eSIM', sub: '도착하자마자 데이터 사용 (Airalo)', href: airaloJapanLink('japan-disney-esim'), subId: 'japan-disney-esim' },
  ];
}

/** Klook ticket rows for other pages (the Seoul Lotte World page); `prefix` tells the page apart in Travelpayouts. */
export function japanTicketAds(prefix: string): Row[] {
  return [
    { icon: '🎢', title: '오사카 USJ 입장권', sub: 'Klook에서 날짜별 가격 확인', href: klookActivityLink(KLOOK.usjTicket, 'ko', `${prefix}-usj`), subId: `${prefix}-usj` },
    { icon: '🏰', title: '도쿄 디즈니랜드·디즈니씨 입장권', sub: 'Klook에서 날짜별 가격 확인', href: klookActivityLink(KLOOK.tokyoDisney, 'ko', `${prefix}-disney`), subId: `${prefix}-disney` },
  ];
}

export default function JapanBooking({ page }: { page: JapanTrip }) {
  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs space-y-2">
      <h2 className="flex items-center justify-between text-base font-bold text-gray-900 dark:text-white">
        <span>여행 준비</span>
        <span className="text-[11px] font-normal text-gray-400">광고</span>
      </h2>
      {rows(page).map((r) => (
        <a
          key={r.subId}
          href={r.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-sub-id={r.subId}
          className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
          suppressHydrationWarning
        >
          <span>
            <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">
              {r.icon} {r.title}
            </span>
            <span className="block text-xs text-gray-500 dark:text-gray-400">{r.sub}</span>
          </span>
          <span className="text-gray-400" aria-hidden="true">↗</span>
        </a>
      ))}
    </section>
  );
}
