'use client';

import { Lang } from '@/types';
import { KLOOK_ADS, KlookImageAd } from '@/lib/affiliate';
import type { TypeKey } from '@/lib/travelType';
import { PictureAd, klookPicture } from '@/components/map/MapImageAd';

// Seoul's best-known bookable spots, for the first screen (no type yet). One per page load
// (this renders only in the browser), so the picture doesn't change while the visitor reads.
const SEOUL_PICKS = [KLOOK_ADS.lotteWorld, KLOOK_ADS.nSeoulTower, KLOOK_ADS.hanbok, KLOOK_ADS.hanRiverCruise, KLOOK_ADS.seoulSky];
const PICK = SEOUL_PICKS[Math.floor(Math.random() * SEOUL_PICKS.length)];

/** The product that fits each travel type. */
const BY_TYPE: Record<TypeKey, KlookImageAd> = {
  sEa: KLOOK_ADS.nSeoulTower, // 낭만 고독자: a night view alone
  sEA: KLOOK_ADS.seoulSky, // 고독한 탐험가: scout the whole city from above
  sea: KLOOK_ADS.hanbok, // 사색하는 산책자: famous palaces at a quiet hour
  seA: KLOOK_ADS.cityTourBus, // 버킷리스트 헌터: every must-see, efficiently
  SEa: KLOOK_ADS.marketFoodTour, // 다정한 로컬러: chatting at the market
  SEA: KLOOK_ADS.marketFoodTour, // 골목 모험대장: hidden food spots with the crew
  Sea: KLOOK_ADS.hanRiverCruise, // 힐링 메이트: good people, good view
  SeA: KLOOK_ADS.lotteWorld, // 에너자이저 리더: crowds and rides
};

/**
 * Klook picture ad in the travel-type test: a Seoul favourite on the first screen (where ~40% of
 * visitors leave), the product matching the type at the bottom of a result.
 */
export default function QuizPictureAd({ lang, typeKey }: { lang: Lang; typeKey?: TypeKey }) {
  let ad = typeKey ? BY_TYPE[typeKey] : PICK;
  if (lang === 'ko' && !ad.ko) ad = KLOOK_ADS.cityTourBus;
  const place = typeKey ? `travel-type-${typeKey}` : 'travel-type-intro';
  return (
    <div className="rounded-2xl overflow-hidden bg-white text-left">
      <PictureAd ad={klookPicture(ad, lang, place, `klook-quiz-${ad.activity.split('-')[0]}-${place}`)} lang={lang} alwaysLight />
    </div>
  );
}
