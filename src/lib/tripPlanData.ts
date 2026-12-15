// Server side of the trip planner: the slim spot list and the type's hand-picked hidden places, in one language.
import { Lang } from '@/types';
import { SEOUL_SPOTS } from '@/data/spots/seoul';
import { SEOUL_OFFICIAL_SPOTS } from '@/data/spots/seoulOfficial';
import { FORECAST_SPOTS } from '@/data/spots/forecastSpots';
import PICKS_JSON from '@/data/travel-type/picks.json';
import { getHourlyForecast, getSpotSlug } from '@/lib/spots';
import { pick } from '@/lib/i18n/routing';
import { Loc, TypeKey, loc } from '@/lib/travelType';
import { PlanSpot } from '@/lib/tripPlan';

const daytime = (pts: { hour: number; score: number }[]) => pts.filter((p) => p.hour >= 9 && p.hour <= 21).map((p) => p.score);
const isStation = (en: string) => /station/i.test(en);

export function planSpots(lang: Lang): PlanSpot[] {
  const seoul = [...SEOUL_SPOTS.map((s) => ({ s, extra: false })), ...SEOUL_OFFICIAL_SPOTS.map((s) => ({ s, extra: true }))].map(
    ({ s, extra }): PlanSpot => ({
      id: s.id,
      slug: getSpotSlug(s),
      city: 'seoul',
      name: pick(s.name, lang),
      en: s.name.en,
      cat: s.category,
      emoji: s.emoji ?? '📍',
      lat: s.lat,
      lng: s.lng,
      pop: s.baseScore,
      wd: daytime(getHourlyForecast(s, false)),
      we: daytime(getHourlyForecast(s, true)),
      extra: extra || isStation(s.name.en) || undefined,
    })
  );
  const others = FORECAST_SPOTS.map(
    (s): PlanSpot => ({
      id: s.id,
      slug: getSpotSlug(s),
      city: s.city,
      name: pick(s.name, lang),
      en: s.name.en,
      cat: s.category,
      emoji: s.emoji,
      lat: s.lat,
      lng: s.lng,
      pop: s.popularity,
    })
  );
  return [...seoul, ...others];
}

export interface Gem {
  id: string;
  type: TypeKey;
  city: PlanSpot['city'];
  name: string;
  why: string;
  q: string;
}

/** Each type's hand-picked places that are not crowd-tracked spots (src/data/travel-type/picks.json). */
export function planGems(lang: Lang): Gem[] {
  return (PICKS_JSON.picks as { id: string; type: TypeKey; city: Gem['city']; spotId?: number; q: string; name: Loc; why: Loc }[])
    .filter((p) => !p.spotId)
    .map((p) => ({ id: p.id, type: p.type, city: p.city, name: loc(p.name, lang), why: loc(p.why, lang), q: p.q }));
}
