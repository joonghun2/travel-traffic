import { MRT, MRT_SEARCH } from './myrealtrip';
import type { KoreaCity } from '@/lib/affiliate';
import { Lang } from '@/types';

// Korean booking box links: MyRealTrip direct and Trip.com direct. No Adpick links since 2026-12-22.

/** The day the prices below were checked by hand on the product pages; shown under the cards. */
export const PRICES_CHECKED = '2027년 1월 1일';

/** Lotte World product cards. price = the lowest option (as on the product page), note = the usual adult ticket when it costs more. */
export type LotteProduct = { id: string; title: string; price: number; note?: string; image: string; href: string };

export const LOTTE_PRODUCTS: LotteProduct[] = [
  { ...MRT.lotteWorld, price: 30000, note: '종일권 45,500원' },
  { ...MRT.lotteAquarium, price: 24500, note: '1인권 28,000원' },
  { ...MRT.seoulSky, price: 24500, note: '대인권 29,000원' },
  { ...MRT.schoolUniform, price: 20000 },
  // Ice rink (MRT.lotteIceRink, 19000) hidden 2027-01-01: its stated sale period ended 2026-12-31. Add it back here once it is confirmed bookable.
];

/** Trip.com hotel lists, Trip.com Affiliate direct (approved 2026-12-09). */
const TRIP = 'Allianceid=11659089&SID=338012711&trip_sub3=D21995283';
/** Trip.com hotel lists without tracking; jeju is the whole island (Jeju City + Seogwipo), not just Jeju City. */
const TRIP_HOTEL_BASE: Record<KoreaCity, string> = {
  seoul: 'https://www.trip.com/hotels/list?city=274&display=Seoul&optionId=274&optionType=City&optionName=Seoul',
  jeju: 'https://www.trip.com/hotels/list?provinceId=11176&districtId=297&countryId=42&destName=Jeju%20Island&searchWord=Jeju%20Island&searchType=S&optionId=297',
  busan: 'https://www.trip.com/hotels/list?city=253&display=Busan&optionId=253&optionType=City&optionName=Busan',
};
/**
 * Trip.com address per page language. www with locale=ko-KR, ja-JP or zh-TW opened in English, while these open in
 * their own language and keep our tracking (checked 2026-12-24). zh-cn has no address of its own.
 */
const TRIP_HOST: Record<Lang, string> = { ko: 'kr.trip.com', ja: 'jp.trip.com', 'zh-tw': 'tw.trip.com', en: 'www.trip.com', 'zh-cn': 'www.trip.com' };

/** A www.trip.com page with our tracking and a trip_sub1 placement tag, in the page's language. */
export function tripLink(url: string, lang: Lang, sub1: string) {
  const page = url.replace('//www.trip.com/', `//${TRIP_HOST[lang]}/`);
  return `${page}${page.includes('?') ? '&' : '?'}${lang === 'en' ? 'locale=en-US&' : ''}${TRIP}&trip_sub1=${sub1}`;
}

/** A city's Trip.com hotel list in the page's language. */
export const tripHotelLink = (city: KoreaCity, lang: Lang, sub1: string) => tripLink(TRIP_HOTEL_BASE[city], lang, sub1);

const LOTTE_SLUGS = new Set(['lotte-world-theme-park-magic-island', 'jamsil-lotte-world-mall-seokchon-lake']);

/** The MyRealTrip link for a Seoul spot: Lotte World pages get the Lotte World search, others Seoul. */
export function mrtLinkFor(slug: string): { href: string; lotte: boolean } {
  const lotte = LOTTE_SLUGS.has(slug);
  return { href: lotte ? MRT_SEARCH.lotteWorld.href : MRT_SEARCH.seoul.href, lotte };
}

