import { unstable_cache } from 'next/cache';
import { SPOTS_DATA } from '@/data/spotsData';
import { measuredSpotFor } from '@/data/measuredSpots';
import { MeasuredCrowd, Pattern, loadMeasuredCrowd } from '@/lib/measuredCrowd';
import { getSupabaseAdmin } from '@/lib/supabase/server';

// The measured facts that cards, the map and /api/crowd need for every Seoul place at once, kept small:
// the quiet and busy hours, and whether the area usually fills up or empties over the next hour.

export interface MeasuredBrief {
  weekday: Pattern;
  weekend: Pattern;
  /** 168 characters, Sunday 0:00 first: "+" the next hour is usually busier, "-" quieter, "=" about the same. */
  trend: string;
}

/** A change of this many points an hour counts as filling up or emptying. */
const TREND_STEP = 3;

function trendOf(usual: MeasuredCrowd['usual']): string {
  const week = usual.flat();
  return week
    .map((now, i) => {
      const next = week[(i + 1) % week.length];
      if (now === null || next === null) return '=';
      return next - now >= TREND_STEP ? '+' : now - next >= TREND_STEP ? '-' : '=';
    })
    .join('');
}

const load = unstable_cache(
  async (): Promise<Record<number, MeasuredBrief>> => {
    const out: Record<number, MeasuredBrief> = {};
    const queue = SPOTS_DATA.flatMap((spot) => {
      const m = measuredSpotFor(spot);
      return m ? [{ id: spot.id, m }] : [];
    });
    // A few at a time: each area is its own (cached) query. An error rejects, so a partial result is never kept for a day.
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const data = await loadMeasuredCrowd(job.m);
          if (data) out[job.id] = { weekday: data.weekday, weekend: data.weekend, trend: trendOf(data.usual) };
        }
      })
    );
    return out;
  },
  ['measured-all-v1'],
  { revalidate: 24 * 3600 }
);

/** Measured facts by spot id. Empty during `next build` and when the records cannot be read. */
export async function getMeasuredAll(): Promise<Record<number, MeasuredBrief>> {
  if (process.env.NEXT_PHASE === 'phase-production-build' || !getSupabaseAdmin()) return {};
  return load().catch((err) => {
    console.warn('Measured summary unavailable:', err instanceof Error ? err.message : err);
    return {};
  });
}

/** Usual direction of the crowd at this KST weekday and hour. */
export function usualTrend(brief: MeasuredBrief, now = new Date()): 'rising' | 'falling' | 'stable' {
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  const c = brief.trend[kst.getUTCDay() * 24 + kst.getUTCHours()];
  return c === '+' ? 'rising' : c === '-' ? 'falling' : 'stable';
}
