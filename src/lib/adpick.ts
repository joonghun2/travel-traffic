import { MRT, MRT_SEARCH } from './myrealtrip';
import type { KoreaCity } from '@/lib/affiliate';
import { Lang } from '@/types';

// Korean booking box links: MyRealTrip direct and Trip.com direct. No Adpick links since 2026-12-22.

/** The day the prices below were checked by hand on the product pages; shown under the cards. */
export const PRICES_CHECKED = '2026년 12월 23일';

/** Lotte World product cards. price = the lowest option (as on the product page), note = the usual adult ticket when it costs more. */
export type LotteProduct = { id: string; title: string; price: number; note?: string; image: string; href: string };

export const LOTTE_PRODUCTS: LotteProduct[] = [
  { ...MRT.lotteWorld, price: 38500, note: '종일권 45,500원' },
  { ...MRT.lotteAquarium, price: 24500 },
  { ...MRT.seoulSky, price: 24500, note: '대인권 29,000원' },
  { ...MRT.schoolUniform, price: 20000 },
  { ...MRT.lotteIceRink, price: 19000 },
];

/** Trip.com hotel lists, Trip.com Affiliate direct (approved 2026-12-09); trip_sub1 tells the city apart. */
export const TRIP = 'Allianceid=11659089&SID=338012711&trip_sub3=D21995283';
/** Trip.com hotel lists without tracking; jeju is the whole island (Jeju City + Seogwipo), not just Jeju City. */
const TRIP_HOTEL_BASE: Record<KoreaCity, string> = {
  seoul: 'https://www.trip.com/hotels/list?city=274&display=Seoul&optionId=274&optionType=City&optionName=Seoul',
  jeju: 'https://www.trip.com/hotels/list?provinceId=11176&districtId=297&countryId=42&destName=Jeju%20Island&searchWord=Jeju%20Island&searchType=S&optionId=297',
  busan: 'https://www.trip.com/hotels/list?city=253&display=Busan&optionId=253&optionType=City&optionName=Busan',
};
export const TRIP_HOTELS: Record<KoreaCity, string> = {
  seoul: `${TRIP_HOTEL_BASE.seoul}&${TRIP}&trip_sub1=cephotelseoul`,
  jeju: `${TRIP_HOTEL_BASE.jeju}&${TRIP}&trip_sub1=cephoteljeju`,
  busan: `${TRIP_HOTEL_BASE.busan}&${TRIP}&trip_sub1=cephotelbusan`,
};

/** Trip.com site language per page language; zh-cn has none (Trip.com picks it). */
export const TRIP_LOCALE: Partial<Record<Lang, string>> = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', 'zh-tw': 'zh-TW' };

/** A city's Trip.com hotel list in the page's language, with our tracking and a trip_sub1 placement tag. */
export function tripHotelLink(city: KoreaCity, lang: Lang, sub1: string) {
  const locale = TRIP_LOCALE[lang];
  return `${TRIP_HOTEL_BASE[city]}&${locale ? `locale=${locale}&` : ''}${TRIP}&trip_sub1=${sub1}`;
}

const LOTTE_SLUGS = new Set(['lotte-world-theme-park-magic-island', 'jamsil-lotte-world-mall-seokchon-lake']);

/** The MyRealTrip link for a Seoul spot: Lotte World pages get the Lotte World search, others Seoul. */
export function mrtLinkFor(slug: string): { href: string; lotte: boolean } {
  const lotte = LOTTE_SLUGS.has(slug);
  return { href: lotte ? MRT_SEARCH.lotteWorld.href : MRT_SEARCH.seoul.href, lotte };
}

