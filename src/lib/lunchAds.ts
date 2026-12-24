import { TRIP } from '@/lib/adpick';
import { japanTicketAds } from '@/components/japan/JapanBooking';
import { DISHES, type Dish } from '@/data/lunch';

// The one ad on the lunch result (/play/lunch): a trip to where the dish comes from, otherwise a Japan ticket.
// kr.trip.com on purpose: www.trip.com with locale=ko-KR opened in English (checked 2026-12-24). Every page below opened in Korean that day.

export interface LunchAd {
  hook: string;
  title: string;
  sub: string;
  href: string;
  subId: string;
  /** Shown when the ad is not about the dish itself; otherwise the dish picture is used. */
  icon?: string;
}

const trip = (path: string, subId: string) => `https://kr.trip.com/${path}${path.includes('?') ? '&' : '?'}${TRIP}&trip_sub1=${subId}`;

const flight = (hook: string, city: string, path: string, code: string) => {
  const subId = `lunch-flight-${code}`;
  return { hook, title: `서울 → ${city} 항공권`, sub: '트립닷컴에서 가격 보기', href: trip(`flights/${path}/`, subId), subId };
};
const hotel = (hook: string, city: string, query: string, code: string) => {
  const subId = `lunch-hotel-${code}`;
  return { hook, title: `${city} 숙소`, sub: '트립닷컴에서 가격 보기', href: trip(`hotels/list?${query}`, subId), subId };
};

const TOKYO = 'seoul-to-tokyo/airfares-sel-tyo';
const OSAKA = 'seoul-to-osaka/airfares-sel-osa';
const JEJU = 'provinceId=11176&districtId=297&countryId=42&destName=Jeju%20Island&searchWord=Jeju%20Island&searchType=S&optionId=297';
const BUSAN = 'city=253&display=Busan&optionId=253&optionType=City&optionName=Busan';

const BY_DISH: Record<string, LunchAd> = {
  ramen: flight('돈코츠라멘의 고향은 후쿠오카예요', '후쿠오카', 'seoul-to-fukuoka/airfares-sel-fuk', 'fuk'),
  donkatsu: flight('다음 돈가스는 도쿄에서 어때요?', '도쿄', TOKYO, 'tyo'),
  gyukatsu: flight('다음 규카츠는 도쿄에서 어때요?', '도쿄', TOKYO, 'tyo'),
  tendon: flight('다음 텐동은 도쿄에서 어때요?', '도쿄', TOKYO, 'tyo'),
  soba: flight('다음 소바는 도쿄에서 어때요?', '도쿄', TOKYO, 'tyo'),
  udon: flight('다음 우동은 오사카에서 어때요?', '오사카', OSAKA, 'osa'),
  pho: flight('쌀국수의 고향, 하노이로 가 볼까요?', '하노이', 'seoul-to-hanoi/airfares-sel-han', 'han'),
  mulhoe: hotel('다음 물회는 제주에서 어때요?', '제주', JEJU, 'jeju'),
  hoedeopbap: hotel('다음 회덮밥은 제주에서 어때요?', '제주', JEJU, 'jeju'),
  jeonbokjuk: hotel('다음 전복죽은 제주에서 어때요?', '제주', JEJU, 'jeju'),
  gukbap: hotel('돼지국밥 하면 부산이죠', '부산', BUSAN, 'busan'),
};

const JAPAN = japanTicketAds('lunch');

/** Dishes without their own trip take turns between the two Japan tickets, always the same one per dish. */
export function lunchAd(dish: Dish): LunchAd {
  return BY_DISH[dish.id] ?? { hook: '밥 먹으면서 다음 휴가 구경', ...JAPAN[DISHES.indexOf(dish) % JAPAN.length] };
}
