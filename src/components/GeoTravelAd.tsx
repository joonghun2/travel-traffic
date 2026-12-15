'use client';

import { useEffect, useState } from 'react';
import { Lang } from '@/types';
import { TRIP, TRIP_LOCALE } from '@/lib/adpick';

type Geo = { country: string | null; region: string | null };
type Names = Record<Lang, string>;

/** Trip.com route pages ("Flights from Tokyo to Seoul"), checked 2026-12-11. Other countries get "Flights to Seoul". */
const FROM: Record<string, { path: string; name: Names }> = {
  JP: { path: 'tokyo-to-seoul/airfares-tyo-sel', name: { ko: '도쿄', en: 'Tokyo', ja: '東京', 'zh-cn': '东京', 'zh-tw': '東京' } },
  TW: { path: 'taipei-to-seoul/airfares-tpe-sel', name: { ko: '타이베이', en: 'Taipei', ja: '台北', 'zh-cn': '台北', 'zh-tw': '台北' } },
  HK: { path: 'hong-kong-to-seoul/airfares-hkg-sel', name: { ko: '홍콩', en: 'Hong Kong', ja: '香港', 'zh-cn': '香港', 'zh-tw': '香港' } },
  CN: { path: 'shanghai-to-seoul/airfares-sha-sel', name: { ko: '상하이', en: 'Shanghai', ja: '上海', 'zh-cn': '上海', 'zh-tw': '上海' } },
  SG: { path: 'singapore-to-seoul/airfares-sin-sel', name: { ko: '싱가포르', en: 'Singapore', ja: 'シンガポール', 'zh-cn': '新加坡', 'zh-tw': '新加坡' } },
  TH: { path: 'bangkok-to-seoul/airfares-bkk-sel', name: { ko: '방콕', en: 'Bangkok', ja: 'バンコク', 'zh-cn': '曼谷', 'zh-tw': '曼谷' } },
  PH: { path: 'manila-to-seoul/airfares-mnl-sel', name: { ko: '마닐라', en: 'Manila', ja: 'マニラ', 'zh-cn': '马尼拉', 'zh-tw': '馬尼拉' } },
  VN: { path: 'ho-chi-minh-city-to-seoul/airfares-sgn-sel', name: { ko: '호찌민', en: 'Ho Chi Minh City', ja: 'ホーチミン', 'zh-cn': '胡志明市', 'zh-tw': '胡志明市' } },
  MY: { path: 'kuala-lumpur-to-seoul/airfares-kul-sel', name: { ko: '쿠알라룸푸르', en: 'Kuala Lumpur', ja: 'クアラルンプール', 'zh-cn': '吉隆坡', 'zh-tw': '吉隆坡' } },
  AU: { path: 'sydney-to-seoul/airfares-syd-sel', name: { ko: '시드니', en: 'Sydney', ja: 'シドニー', 'zh-cn': '悉尼', 'zh-tw': '雪梨' } },
  US: { path: 'los-angeles-to-seoul/airfares-lax-sel', name: { ko: 'LA', en: 'Los Angeles', ja: 'ロサンゼルス', 'zh-cn': '洛杉矶', 'zh-tw': '洛杉磯' } },
};

const TEXT: Record<Lang, { ad: string; title: string; flightFrom: string; flight: string; flightSub: string; hotel: string; hotelSub: string }> = {
  ko: { ad: '광고', title: '서울 여행 준비', flightFrom: '{city} → 서울 항공권', flight: '서울행 항공권', flightSub: 'Trip.com 최저가 비교', hotel: '서울 숙소 보기', hotelSub: 'Trip.com 서울 호텔 최저가' },
  en: { ad: 'Ad', title: 'Plan your Seoul trip', flightFrom: 'Flights {city} → Seoul', flight: 'Flights to Seoul', flightSub: 'Compare fares on Trip.com', hotel: 'Seoul hotels', hotelSub: 'Best prices on Trip.com' },
  ja: { ad: '広告', title: 'ソウル旅行の準備', flightFrom: '{city} → ソウル 航空券', flight: 'ソウル行き航空券', flightSub: 'Trip.comで最安値を比較', hotel: 'ソウルのホテル', hotelSub: 'Trip.comで最安値をチェック' },
  'zh-cn': { ad: '广告', title: '首尔旅行准备', flightFrom: '{city} → 首尔 机票', flight: '飞往首尔的机票', flightSub: '在 Trip.com 比较票价', hotel: '首尔酒店', hotelSub: 'Trip.com 最低价' },
  'zh-tw': { ad: '廣告', title: '首爾旅行準備', flightFrom: '{city} → 首爾 機票', flight: '飛往首爾的機票', flightSub: '在 Trip.com 比較票價', hotel: '首爾飯店', hotelSub: 'Trip.com 最低價' },
};

/** Seoul (11), Incheon (28) and Gyeonggi (41): close enough that a Seoul hotel is no use, and where Korean mobile IPs land. */
const NEAR_SEOUL = new Set(['11', '28', '41']);

const rowCls =
  'flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors';

const tripLink = (url: string, sub1: string, lang: Lang) => {
  const locale = TRIP_LOCALE[lang];
  return `${url}${url.includes('?') ? '&' : '?'}${locale ? `locale=${locale}&` : ''}${TRIP}&trip_sub1=${sub1}`;
};

/**
 * On Seoul spot pages: overseas visitors see flights to Seoul, plus Seoul hotels on Korean pages; Koreans outside
 * the Seoul area see Seoul hotels on Korean pages. Everyone else (Seoul area, unknown location) sees nothing here (2026-12-11).
 */
export default function GeoTravelAd({ lang, slug }: { lang: Lang; slug: string }) {
  const [geo, setGeo] = useState<Geo | null>(null);

  useEffect(() => {
    const KEY = 'cep-geo';
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) return setGeo(JSON.parse(saved));
    } catch {}
    const as = new URLSearchParams(window.location.search).get('as');
    fetch(`/api/geo${as ? `?as=${encodeURIComponent(as)}` : ''}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((g: Geo | null) => {
        if (!g) return;
        setGeo(g);
        try {
          if (!as) sessionStorage.setItem(KEY, JSON.stringify(g));
        } catch {}
      })
      .catch(() => {});
  }, []);

  if (!geo?.country) return null;
  const overseas = geo.country !== 'KR';
  const outsideSeoul = geo.country === 'KR' && Boolean(geo.region) && !NEAR_SEOUL.has(geo.region!);
  // Foreign-language pages already list Seoul hotels in the plan-your-visit box, so the hotel row is Korean-only here.
  const showHotel = lang === 'ko';
  if (!overseas && !(outsideSeoul && showHotel)) return null;

  const text = TEXT[lang];
  const from = overseas ? FROM[geo.country] : undefined;
  const flightUrl = `https://www.trip.com/flights/${from ? from.path : 'to-seoul/airfares-sel'}/`;
  const hotelUrl = 'https://www.trip.com/hotels/list?city=274&display=Seoul&optionId=274&optionType=City&optionName=Seoul';
  const where = overseas ? `abroad-${geo.country.toLowerCase()}` : `kr-${geo.region}`;

  return (
    <aside className="space-y-2" aria-label={text.title}>
      <p className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400">
        <span>{text.title}</span>
        <span className="font-normal">{text.ad}</span>
      </p>
      {overseas && (
        <a href={tripLink(flightUrl, 'cepgeoflight', lang)} target="_blank" rel="sponsored noopener noreferrer" data-sub-id={`trip-geo-flight-${where}-${slug}`} className={rowCls}>
          <span>
            <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">
              ✈️ {from ? text.flightFrom.replace('{city}', from.name[lang]) : text.flight}
            </span>
            <span className="block text-xs text-gray-500 dark:text-gray-400">{text.flightSub}</span>
          </span>
          <span className="text-gray-400" aria-hidden="true">↗</span>
        </a>
      )}
      {showHotel && (
        <a href={tripLink(hotelUrl, 'cepgeohotel', lang)} target="_blank" rel="sponsored noopener noreferrer" data-sub-id={`trip-geo-hotel-${where}-${slug}`} className={rowCls}>
          <span>
            <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">🏨 {text.hotel}</span>
            <span className="block text-xs text-gray-500 dark:text-gray-400">{text.hotelSub}</span>
          </span>
          <span className="text-gray-400" aria-hidden="true">↗</span>
        </a>
      )}
    </aside>
  );
}
