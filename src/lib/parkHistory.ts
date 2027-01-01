import { unstable_cache } from 'next/cache';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import type { ParkId } from '@/lib/japanParks';

// Usual waits of a Japanese park by weekday and hour, from our own 10-minute records of the posted waits
// (supabase/japan-park-waits.sql, saved since 2026-12-15; the numbers come from Queue-Times.com).

/** Hours in the table, Japan time. The park closes at different times, so late hours can be missing on some days. */
export const PARK_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
/** Hours the park is open every day: only these are used to compare one day with another. */
const DAY_HOURS = [10, 11, 12, 13, 14, 15, 16, 17];
const MAX_DAYS = 182;
/** No table before this many recorded days; a weekday's row stays empty until it has two. */
const MIN_DAYS_TABLE = 10;
const MIN_DAYS_ROW = 2;
/** Recorded days of every weekday before one is named the quietest. */
const MIN_DAYS_RANK = 3;
/** An hour counts for a day only with this many readings (about 6 are saved per hour). */
const MIN_READINGS = 3;

export interface WaitReading {
  observed_at: string;
  avg_wait: number | null;
}

export interface HourWait {
  hour: number;
  wait: number;
}

export interface DowWait {
  /** 0 = Sunday. */
  dow: number;
  wait: number;
  days: number;
}

export interface ParkHistory {
  from: string;
  to: string;
  days: number;
  samples: number;
  /** Average posted wait in minutes [day of week, 0 = Sunday][index in PARK_HOURS]; null = not recorded. */
  usual: (number | null)[][];
  byDow: DowWait[];
  /** Shortest and longest hour of the day, over all recorded days. */
  shortest: HourWait;
  longest: HourWait;
  /** Null until every weekday has enough recorded days to be compared. */
  rank: { quietest: DowWait; busiest: DowWait } | null;
}

const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

/** Every recorded day counts the same, however many readings it has. Null while there are too few days. */
export function summarizeWaits(readings: WaitReading[]): ParkHistory | null {
  const days = new Map<string, Map<number, number[]>>();
  for (const r of readings) {
    if (r.avg_wait === null) continue;
    const jst = new Date(Date.parse(r.observed_at) + 9 * 3600 * 1000).toISOString();
    const day = jst.slice(0, 10);
    const hour = Number(jst.slice(11, 13));
    if (!PARK_HOURS.includes(hour)) continue;
    const hours = days.get(day) ?? new Map<number, number[]>();
    hours.set(hour, [...(hours.get(hour) ?? []), r.avg_wait]);
    days.set(day, hours);
  }

  // Only days recorded through all daytime hours: a half-recorded day would bend the averages.
  const full = [...days]
    .map(([date, hours]) => ({
      date,
      dow: new Date(`${date}T00:00:00Z`).getUTCDay(),
      samples: [...hours.values()].reduce((s, w) => s + w.length, 0),
      hours: new Map([...hours].filter(([, w]) => w.length >= MIN_READINGS).map(([h, w]) => [h, mean(w)])),
    }))
    .filter((d) => DAY_HOURS.every((h) => d.hours.has(h)))
    .sort((a, b) => a.date.localeCompare(b.date));

  const at = (list: typeof full, hour: number) => list.flatMap((d) => d.hours.get(hour) ?? []);
  const byDow = [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    const list = full.filter((d) => d.dow === dow);
    return { dow, days: list.length, wait: list.length ? Math.round(mean(list.map((d) => mean(DAY_HOURS.map((h) => d.hours.get(h)!))))) : 0 };
  });
  if (full.length < MIN_DAYS_TABLE) return null;

  const usual = byDow.map(({ dow, days: recorded }) =>
    PARK_HOURS.map((h) => {
      if (recorded < MIN_DAYS_ROW) return null;
      const waits = at(full.filter((d) => d.dow === dow), h);
      return waits.length ? Math.round(mean(waits)) : null;
    })
  );
  // Hours missing on many days (early opening, late closing) are not comparable with the rest.
  const hourly = PARK_HOURS.map((hour) => ({ hour, waits: at(full, hour) }))
    .filter((h) => h.waits.length >= full.length * 0.8)
    .map((h) => ({ hour: h.hour, wait: Math.round(mean(h.waits)) }));
  const sorted = [...byDow].sort((a, b) => a.wait - b.wait);

  return {
    from: full[0].date,
    to: full[full.length - 1].date,
    days: full.length,
    samples: full.reduce((s, d) => s + d.samples, 0),
    usual,
    byDow,
    shortest: hourly.reduce((min, h) => (h.wait < min.wait ? h : min)),
    longest: hourly.reduce((max, h) => (h.wait > max.wait ? h : max)),
    rank:
      byDow.every((d) => d.days >= MIN_DAYS_RANK) && sorted[0].wait < sorted[6].wait ? { quietest: sorted[0], busiest: sorted[6] } : null,
  };
}

const load = unstable_cache(
  async (park: ParkId): Promise<ParkHistory | null> => {
    const db = getSupabaseAdmin();
    if (!db) throw new Error('supabase_not_configured');
    const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    const until = new Date(`${today}T00:00:00+09:00`);
    const since = new Date(until.getTime() - MAX_DAYS * 86400000);
    const rows: WaitReading[] = [];
    // PostgREST returns at most 1000 rows per request.
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db
        .from('japan_park_readings')
        .select('observed_at, avg_wait')
        .eq('park', park)
        .gte('observed_at', since.toISOString())
        .lt('observed_at', until.toISOString())
        .order('observed_at')
        .range(from, from + 999);
      if (error) throw new Error(error.message);
      rows.push(...((data ?? []) as WaitReading[]));
      if (!data || data.length < 1000) break;
    }
    return summarizeWaits(rows);
  },
  ['park-history-v1'],
  { revalidate: 24 * 3600 }
);

/** Usual waits of a park, or null (the page leaves the table out) when they cannot be read or are too few. */
export async function getParkHistory(park: ParkId): Promise<ParkHistory | null> {
  if (!getSupabaseAdmin()) return null;
  return load(park).catch((err) => {
    console.warn('Park history unavailable:', err instanceof Error ? err.message : err);
    return null;
  });
}
