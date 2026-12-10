import { KoreaCity } from '@/lib/affiliate';

// Adpick Shopping Mate links (made 2026-12-08). Each short link opens the page in the comment.
// Adpick links are opaque, so a new destination needs a new link from Adpick.
export const ADPICK = {
  /** MyRealTrip search "롯데월드" — tickets and tours. */
  mrtLotteWorld: 'https://bitl.bz/E0lpvr',
  /** MyRealTrip search "서울" — tours, tickets, activities. */
  mrtSeoul: 'https://bitl.bz/21c8Fp',
};

/** Lotte World product cards (MyRealTrip via Adpick, links made 2026-12-08). Prices as of that day. */
export type AdpickProduct = { id: string; title: string; price: number; image: string; href: string };
const MRT_IMG = 'https://dry7pvlp22cox.cloudfront.net/mrt-images-prod';
export const LOTTE_PRODUCTS: AdpickProduct[] = [
  { id: '7525905', title: '롯데월드 어드벤처 종합이용권', price: 30000, image: `${MRT_IMG}/2026/12/02/ZjRy/bqJdWFBN4t?width=480&quality=75`, href: 'https://bitl.bz/0eqjCi' },
  { id: '7520904', title: '롯데월드 아쿠아리움 입장권', price: 24500, image: `${MRT_IMG}/2026/12/02/nzyc/yW2T51ivL8?width=480&quality=75`, href: 'https://bitl.bz/BQ6oRE' },
  { id: '7523022', title: '롯데월드타워 서울스카이 전망대', price: 24500, image: `${MRT_IMG}/2026/12/03/ozvn/Fagkyk5wh0?width=480&quality=75`, href: 'https://bitl.bz/HkaxE1' },
  { id: '3886184', title: '잠실 감성교복 대여 (잠실본점)', price: 20000, image: `${MRT_IMG}/2024/11/27/CRwB/BxDqFvvgeZ.jpg?width=480&quality=75`, href: 'https://bitl.bz/9qGCKl' },
  { id: '6116971', title: '롯데월드 아이스링크', price: 19000, image: `${MRT_IMG}/2026/10/19/yD2s/RN8hlEjuT6?width=480&quality=75`, href: 'https://bitl.bz/BC3GzM' },
];

/** Trip.com hotel lists, Trip.com Affiliate direct (approved 2026-12-09); trip_sub1 tells the city apart. */
const TRIP = 'Allianceid=11659089&SID=338012711&trip_sub3=D21995283';
export const TRIP_HOTELS: Record<KoreaCity, string> = {
  seoul: `https://www.trip.com/hotels/list?city=274&display=Seoul&optionId=274&optionType=City&optionName=Seoul&${TRIP}&trip_sub1=cephotelseoul`,
  // Whole Jeju Island (Jeju City + Seogwipo), not just Jeju City.
  jeju: `https://www.trip.com/hotels/list?provinceId=11176&districtId=297&countryId=42&destName=Jeju%20Island&searchWord=Jeju%20Island&searchType=S&optionId=297&${TRIP}&trip_sub1=cephoteljeju`,
  busan: `https://www.trip.com/hotels/list?city=253&display=Busan&optionId=253&optionType=City&optionName=Busan&${TRIP}&trip_sub1=cephotelbusan`,
};

const LOTTE_SLUGS = new Set(['lotte-world-theme-park-magic-island', 'jamsil-lotte-world-mall-seokchon-lake']);

/** The MyRealTrip link for a Seoul spot: Lotte World pages get the Lotte World search, others Seoul. */
export function mrtLinkFor(slug: string): { href: string; lotte: boolean } {
  const lotte = LOTTE_SLUGS.has(slug);
  return { href: lotte ? ADPICK.mrtLotteWorld : ADPICK.mrtSeoul, lotte };
}

/** 공정위 추천·보증 표시: the shortest form that still says it's an ad and that we earn a commission. Sits in the box's own title. */
export const ADPICK_DISCLOSURE = '구매 시 수수료를 받아요';
