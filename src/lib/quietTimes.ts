import { unstable_cache } from 'next/cache';
import { SEOUL_SPOTS } from '@/data/spots/seoul';
import { MeasuredSpot, measuredSpotFor } from '@/data/measuredSpots';
import { Pattern, loadMeasuredCrowd } from '@/lib/measuredCrowd';
import { getSupabaseAdmin } from '@/lib/supabase/server';

// Data of /seoul/quiet-times: which well-known Seoul places are least crowded at each weekday and time of day,
// from our own records. Only the hand-picked places are compared; stations and minor parks would fill every list.

/** Time slots compared, as KST hours. */
export const SLOTS = [[10, 11], [12, 13], [14, 15, 16], [17, 18, 19, 20]];
export const TOP = 6;
/** Riverside parks are nearly always calm: leave room for other kinds of places. */
const MAX_NATURE = 3;
/** The site's "relaxed" band. */
const RELAXED_BELOW = 40;

/** Regular closing days (0 = Sunday) by spot id: an empty palace is not a tip. */
const CLOSED: Record<number, number> = {
  3: 2, 33: 2, // Gyeongbokgung, Jongmyo: Tuesday
  20: 1, 32: 1, 52: 1, // Deoksugung, Changdeokgung, Seolleung: Monday
  37: 1, 39: 1, // Seoul Botanic Park, MMCA Gwacheon: Monday
  12: 0, 21: 0, // Gwangjang and Namdaemun markets: most shops on Sunday
};
/** Places that (mostly) shut before the evening slot ends. */
const NO_EVENING = new Set([19, 21, 24, 37, 39, 44, 52]);

export interface QuietPick {
  id: number;
  score: number;
}

export interface QuietTimes {
  from: string;
  to: string;
  days: number;
  /** Places compared. */
  places: number;
  /** [0 = Sunday .. 6][slot]: calmest places first. */
  byDay: QuietPick[][][];
  /** Monday-Friday average per slot. */
  weekday: QuietPick[][];
  /** Average of the places without a closing day, 10:00-21:00, by day (0 = Sunday). */
  dayAverage: number[];
  /** Busiest place, day and slot of the week. */
  busiest: QuietPick & { dow: number; slot: number };
  /** The most visited places with their own quiet and busy hours; not those that look calm only because they shut. */
  famous: { id: number; weekday: Pattern; weekend: Pattern }[];
}

const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

const load = unstable_cache(
  async (): Promise<QuietTimes | null> => {
    const pool = SEOUL_SPOTS.flatMap((spot) => {
      const m = spot.category !== 'neighborhood' && measuredSpotFor(spot);
      return m ? [{ spot, m }] : [];
    });
    const rows: { spot: (typeof pool)[number]['spot']; m: MeasuredSpot; data: NonNullable<Awaited<ReturnType<typeof loadMeasuredCrowd>>> }[] = [];
    const queue = [...pool];
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const data = await loadMeasuredCrowd(job.m);
          if (data) rows.push({ ...job, data });
        }
      })
    );
    if (!rows.length) return null;
    // Same order every time, most visited first: this also settles ties.
    rows.sort((a, b) => b.spot.baseScore - a.spot.baseScore || a.spot.id - b.spot.id);

    const scoreAt = ({ spot, m, data }: (typeof rows)[number], dow: number, slot: number): number | null => {
      if (CLOSED[spot.id] === dow || (slot === 3 && NO_EVENING.has(spot.id))) return null;
      const v = SLOTS[slot].map((h) => (m.advice.includes(h) ? data.usual[dow][h] : null));
      return v.some((x) => x === null) ? null : mean(v as number[]);
    };
    const rank = (days: number[], slot: number): QuietPick[] => {
      const areas = new Set<string>();
      let nature = 0;
      return rows
        .flatMap((r) => {
          const v = days.map((d) => scoreAt(r, d, slot)).filter((x): x is number => x !== null);
          return v.length ? [{ r, score: Math.round(mean(v)) }] : [];
        })
        .filter((x) => x.score < RELAXED_BELOW)
        .sort((a, b) => a.score - b.score)
        .filter(({ r }) => {
          // Places in one official area share the same figures: keep the best known.
          if (areas.has(r.m.area)) return false;
          if (r.spot.category === 'nature' && nature >= MAX_NATURE) return false;
          areas.add(r.m.area);
          if (r.spot.category === 'nature') nature++;
          return true;
        })
        .slice(0, TOP)
        .map(({ r, score }) => ({ id: r.spot.id, score }));
    };

    let busiest: QuietTimes['busiest'] = { id: 0, score: -1, dow: 0, slot: 0 };
    for (const r of rows)
      for (let dow = 0; dow < 7; dow++)
        SLOTS.forEach((_, slot) => {
          const s = scoreAt(r, dow, slot);
          if (s !== null && Math.round(s) > busiest.score) busiest = { id: r.spot.id, score: Math.round(s), dow, slot };
        });

    const always = rows.filter((r) => CLOSED[r.spot.id] === undefined);
    return {
      from: rows.map((r) => r.data.from).sort()[0],
      to: rows.map((r) => r.data.to).sort().at(-1)!,
      days: Math.max(...rows.map((r) => r.data.days)),
      places: rows.length,
      byDay: [0, 1, 2, 3, 4, 5, 6].map((dow) => SLOTS.map((_, slot) => rank([dow], slot))),
      weekday: SLOTS.map((_, slot) => rank([1, 2, 3, 4, 5], slot)),
      dayAverage: [0, 1, 2, 3, 4, 5, 6].map((dow) =>
        Math.round(mean(always.map((r) => mean(SLOTS.flat().flatMap((h) => r.data.usual[dow][h] ?? [])))))
      ),
      busiest,
      famous: always.filter((r) => !NO_EVENING.has(r.spot.id)).slice(0, 12).map((r) => ({ id: r.spot.id, weekday: r.data.weekday, weekend: r.data.weekend })),
    };
  },
  ['quiet-times-v1'],
  { revalidate: 24 * 3600 }
);

/** Null only without a database (local machine). An error is thrown, so a page without records is never cached. */
export async function getQuietTimes(): Promise<QuietTimes | null> {
  return getSupabaseAdmin() ? load() : null;
}
