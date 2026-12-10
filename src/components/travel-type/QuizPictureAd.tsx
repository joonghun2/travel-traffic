'use client';

import { Lang } from '@/types';
import { KLOOK_ADS } from '@/lib/affiliate';
import { PictureAd, klookPicture } from '@/components/map/MapImageAd';

// Seoul's best-known bookable spots; the test is about travelling in Seoul. One per page load
// (this renders only in the browser), so the picture doesn't change while the visitor reads.
const SEOUL_PICKS = [KLOOK_ADS.lotteWorld, KLOOK_ADS.nSeoulTower, KLOOK_ADS.hanbok, KLOOK_ADS.hanRiverCruise, KLOOK_ADS.seoulSky];
const PICK = SEOUL_PICKS[Math.floor(Math.random() * SEOUL_PICKS.length)];

/** Picture ad at the bottom of the travel-type test's first screen, where ~40% of visitors leave. */
export default function QuizPictureAd({ lang }: { lang: Lang }) {
  const key = PICK.activity.split('-')[0];
  return (
    <div className="mt-2 rounded-2xl overflow-hidden bg-white text-left">
      <PictureAd ad={klookPicture(PICK, lang, 'travel-type-intro', `klook-quiz-${key}-travel-type-intro`)} lang={lang} alwaysLight />
    </div>
  );
}
