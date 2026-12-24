import { unstable_cache } from 'next/cache';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import type { MeasuredSpot } from '@/data/measuredSpots';

// Measured crowd pattern of one Seoul area, from our own records (supabase/crowd-history.sql: Seoul's
// real-time population score saved every 10 minutes since late October 2026, rolled up per hour each night).

/** Every weekday needs at least this many recorded days before we publish averages. */
const MIN_DAYS_PER_DOW = 3;

/** Averages cover the latest half year, so they follow the season and the query stays small. */
const MAX_DAYS = 182;

export interface HourlyRow {
  day: string;
  hour: number;
  dow: number;
  samples: number;
  avg_score: number;
}

export interface HourPick {
  hour: number;
  score: number;
}

export interface Pattern {
  quiet: HourPick;
  /** Busiest three hours in a row, starting at `hour`. */
  busy: HourPick;
}

export interface MeasuredCrowd {
  from: string;
  to: string;
  /** Recorded days and 10-minute readings behind the averages. */
  days: number;
  samples: number;
  /** Average score [day of week, 0 = Sunday][hour 0-23]; null = never recorded. */
  usual: (number | null)[][];
  weekday: Pattern;
  weekend: Pattern;
  /** Recorded day with the highest average over the hours in the table. */
  busiestDay: { date: string; score: number };
}

const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

function pattern(rows: HourlyRow[], advice: number[]): Pattern | null {
  const byHour = advice.map((hour) => ({ hour, scores: rows.filter((r) => r.hour === hour).map((r) => r.avg_score) }));
  if (byHour.some((h) => h.scores.length === 0)) return null;
  const avg = byHour.map((h) => ({ hour: h.hour, score: mean(h.scores) }));
  const windows = avg.slice(0, -2).map((h, i) => ({ hour: h.hour, score: mean([h.score, avg[i + 1].score, avg[i + 2].score]) }));
  const busy = windows.reduce((max, w) => (w.score > max.score ? w : max));
  // An uneven rush can have a calm hour inside it: pick the quiet hour outside the busiest three.
  const outside = avg.filter((h) => h.hour < busy.hour || h.hour > busy.hour + 2);
  // Hours within a point of the minimum are equally quiet: name the earliest one.
  const lowest = Math.min(...outside.map((h) => h.score));
  const quiet = outside.find((h) => h.score <= lowest + 1)!;
  return { quiet: { hour: quiet.hour, score: Math.round(quiet.score) }, busy: { hour: busy.hour, score: Math.round(busy.score) } };
}

/** Averages of the hourly records, or null while there are too few of them. */
export function summarize(rows: HourlyRow[], hours: number[], advice: number[]): MeasuredCrowd | null {
  const byDay = new Map<string, HourlyRow[]>();
  for (const r of rows) byDay.set(r.day, [...(byDay.get(r.day) ?? []), r]);
  const daysOf = (dow: number) => new Set(rows.filter((r) => r.dow === dow).map((r) => r.day)).size;
  if ([0, 1, 2, 3, 4, 5, 6].some((dow) => daysOf(dow) < MIN_DAYS_PER_DOW)) return null;

  const usual = Array.from({ length: 7 }, (_, dow) =>
    Array.from({ length: 24 }, (_, hour) => {
      const scores = rows.filter((r) => r.dow === dow && r.hour === hour).map((r) => r.avg_score);
      return scores.length ? Math.round(mean(scores)) : null;
    })
  );
  const isWeekend = (r: HourlyRow) => r.dow === 0 || r.dow === 6;
  const weekday = pattern(rows.filter((r) => !isWeekend(r)), advice);
  const weekend = pattern(rows.filter(isWeekend), advice);
  // Only days recorded through all table hours can be compared with each other.
  const fullDays = [...byDay].flatMap(([date, r]) => {
    const open = r.filter((x) => hours.includes(x.hour));
    return open.length === hours.length ? [{ date, score: Math.round(mean(open.map((x) => x.avg_score))) }] : [];
  });
  if (!weekday || !weekend || !fullDays.length) return null;

  const dates = [...byDay.keys()].sort();
  return {
    from: dates[0],
    to: dates[dates.length - 1],
    days: dates.length,
    samples: rows.reduce((s, r) => s + r.samples, 0),
    usual,
    weekday,
    weekend,
    busiestDay: fullDays.reduce((max, d) => (d.score > max.score ? d : max)),
  };
}

const load = unstable_cache(
  async (areaCode: string, hours: number[], advice: number[]): Promise<MeasuredCrowd | null> => {
    const db = getSupabaseAdmin();
    if (!db) throw new Error('supabase_not_configured');
    const kstDate = (daysAgo: number) => new Date(Date.now() + 9 * 3600 * 1000 - daysAgo * 86400000).toISOString().slice(0, 10);
    const rows: HourlyRow[] = [];
    // PostgREST returns at most 1000 rows per request.
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db
        .from('seoul_area_hourly')
        .select('day, hour, dow, samples, avg_score')
        .eq('area_code', areaCode)
        .gte('day', kstDate(MAX_DAYS))
        .lt('day', kstDate(0))
        .order('day')
        .order('hour')
        .range(from, from + 999);
      if (error) throw new Error(error.message);
      rows.push(...((data ?? []) as HourlyRow[]));
      if (!data || data.length < 1000) break;
    }
    return summarize(rows, hours, advice);
  },
  ['measured-crowd-v5'],
  // The records grow once a night; about 120 areas share the database's monthly traffic allowance.
  { revalidate: 24 * 3600 }
);

/** Same as getMeasuredCrowd, but a failed read rejects (null = too few records). */
export const loadMeasuredCrowd = ({ area, hours, advice }: MeasuredSpot) => load(area, hours, advice);

/** Measured pattern of an area, or null (page falls back to the estimate) when it cannot be read. */
export async function getMeasuredCrowd({ area, hours, advice }: MeasuredSpot): Promise<MeasuredCrowd | null> {
  if (!getSupabaseAdmin()) return null;
  return load(area, hours, advice).catch((err) => {
    console.warn('Measured crowd unavailable:', err instanceof Error ? err.message : err);
    return null;
  });
}
