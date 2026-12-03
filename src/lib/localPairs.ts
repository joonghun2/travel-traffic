import { Lang, Spot } from '@/types';
import { LOCAL_PAIRS } from '@/data/localPairs';
import { SPOTS_DATA } from '@/data/spotsData';
import { calculateDistanceKm } from '@/lib/geoUtils';
import { pick } from '@/lib/i18n/routing';
import { getSpotSlug } from '@/lib/slug';

export interface PairStop {
  id: number;
  slug: string;
  name: string;
  emoji: string;
}

/** A pair in one language, small enough to hand to client components. */
export interface PairView {
  famous: PairStop;
  local: PairStop;
  why: string;
  km: number;
  famousEn: string;
}

const byId = new Map(SPOTS_DATA.map((s) => [s.id, s]));
const stop = (s: Spot, lang: Lang): PairStop => ({ id: s.id, slug: getSpotSlug(s), name: pick(s.name, lang), emoji: s.emoji || '📍' });

export function localPairs(lang: Lang): PairView[] {
  return LOCAL_PAIRS.flatMap((p) => {
    const f = byId.get(p.famous);
    const l = byId.get(p.local);
    return f && l
      ? [{ famous: stop(f, lang), local: stop(l, lang), why: p.why[lang], km: calculateDistanceKm(f.lat, f.lng, l.lat, l.lng), famousEn: f.name.en }]
      : [];
  });
}
