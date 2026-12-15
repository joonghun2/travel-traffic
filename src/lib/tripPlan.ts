// Trip planner (/play/trip-plan): builds a 1–4 day route from the site's own spot data, no AI calls.
// Client-safe: the page passes a slim spot list (src/lib/tripPlanData.ts) and this file does the rest.
import { CityId, SpotCategory } from '@/types';
import { TypeKey } from '@/lib/travelType';

export type Cat = Exclude<SpotCategory, 'all'>;

export interface PlanSpot {
  id: number;
  slug: string;
  city: CityId;
  name: string;
  /** English name, for Klook searches. */
  en: string;
  cat: Cat;
  emoji: string;
  lat: number;
  lng: number;
  /** Popularity 0–100 (Seoul base score, Jeju/Busan average forecast concentration). */
  pop: number;
  /** Seoul only: typical crowd score at 9:00–21:00 on a weekday / weekend (index 0 = 9:00). */
  wd?: number[];
  we?: number[];
  /** Only used when a spot page asks for it (?must=), never picked on its own. */
  extra?: boolean;
}

export interface PlanInput {
  city: CityId;
  days: number;
  type: TypeKey;
  weekend: boolean;
  seed: number;
  /** Slug of a spot that must be on day 1 (from a spot page). */
  must?: string;
}

export interface Stop {
  spot: PlanSpot;
  hour: number;
  /** Typical crowd score at that hour (Seoul). */
  crowd?: number;
  /** Straight-line km from the previous stop. */
  moveKm?: number;
}

export const DAY_OPTIONS = [1, 2] as const;
export const MAX_DAYS = 4;
export const CITIES: CityId[] = ['seoul', 'busan', 'jeju'];

/** Visit start times for a day with 2, 3 or 4 stops. */
const SLOTS: Record<number, number[]> = { 2: [10, 15], 3: [10, 14, 17], 4: [10, 13, 15, 18] };
/** How far a day may spread: Jeju is driven, Seoul and Busan are walked and ridden. */
const RADIUS: Record<CityId, number> = { seoul: 3, busan: 5, jeju: 12 };

// Category fit per type letter: S social / s solo, E explore / e classic, A active / a calm.
const FIT: Record<string, Partial<Record<Cat, number>>> = {
  S: { food: 0.5, shopping: 0.4, attraction: 0.4 },
  s: { nature: 0.5, view: 0.3, palace: 0.3 },
  E: { nature: 0.4, view: 0.3 },
  e: { palace: 0.5, attraction: 0.3, shopping: 0.2 },
  A: { attraction: 0.3, shopping: 0.2 },
  a: { nature: 0.3, view: 0.2, palace: 0.2 },
};

export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Deterministic 0–1 noise so "shuffle" gives a different but repeatable plan. */
function noise(seed: number, id: number) {
  const x = Math.sin(seed * 12.9898 + id * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const crowdAt = (s: PlanSpot, hour: number, weekend: boolean) => (weekend ? s.we : s.wd)?.[hour - 9];

/** How busy this hour is for this place compared with the rest of its day (9:00–21:00). */
export function relativeCrowd(s: PlanSpot, hour: number, weekend: boolean): 'quiet' | 'normal' | 'busy' | undefined {
  const day = weekend ? s.we : s.wd;
  const c = day?.[hour - 9];
  if (!day || c === undefined) return undefined;
  const lo = Math.min(...day);
  const r = (c - lo) / (Math.max(...day) - lo || 1);
  return r < 0.34 ? 'quiet' : r < 0.67 ? 'normal' : 'busy';
}

export const stopsPerDay = (type: TypeKey) => (type[2] === 'A' ? 4 : 3);

/** Rough travel minutes for a straight-line distance (shown as "about"). */
export function moveMinutes(city: CityId, d: number): { mode: 'walk' | 'transit' | 'drive'; min: number } {
  if (city === 'jeju') return { mode: 'drive', min: Math.max(5, Math.round((d * 1.3 * 60) / 45 + 5)) };
  if (d <= 1.2) return { mode: 'walk', min: Math.max(3, Math.round((d * 1.3 * 60) / 4.5)) };
  return { mode: 'transit', min: Math.round((d * 1.4 * 60) / 20 + 10) };
}

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
}

/** Best visiting order and times for one day: quiet hours first (Seoul), short moves, views last, palaces before closing. */
function orderDay(picks: PlanSpot[], inp: PlanInput): Stop[] {
  const hours = SLOTS[picks.length] ?? SLOTS[3].slice(0, picks.length);
  const R = RADIUS[inp.city];
  let best: { cost: number; order: PlanSpot[] } | null = null;
  for (const order of permutations(picks)) {
    let cost = 0;
    order.forEach((s, i) => {
      const h = hours[i];
      const c = crowdAt(s, h, inp.weekend);
      if (c !== undefined) cost += c / 100;
      if (s.cat === 'palace' && h >= 17) cost += 1;
      if (s.cat === 'view' && i === order.length - 1) cost -= 0.3;
      if (s.cat === 'food' && (h === 13 || h === 18)) cost -= 0.15;
      if (i > 0) cost += (km(order[i - 1], s) / R) * 0.5;
    });
    if (!best || cost < best.cost) best = { cost, order };
  }
  return best!.order.map((spot, i) => ({
    spot,
    hour: hours[i],
    crowd: crowdAt(spot, hours[i], inp.weekend),
    moveKm: i > 0 ? Math.round(km(best!.order[i - 1], spot) * 10) / 10 : undefined,
  }));
}

/** The whole plan: one area per day, chosen for the traveller's type, then ordered within the day. */
export function buildPlan(all: PlanSpot[], inp: PlanInput): Stop[][] {
  const spots = all.filter((s) => s.city === inp.city);
  const pool = spots.filter((s) => !s.extra);
  const pops = pool.map((s) => s.pop);
  const lo = Math.min(...pops);
  const span = Math.max(...pops) - lo || 1;
  const explore = inp.type[1] === 'E';
  const pref = (s: PlanSpot) => {
    const p = (s.pop - lo) / span;
    const fit = inp.type.split('').reduce((sum, letter) => sum + (FIT[letter][s.cat] ?? 0), 0);
    return 1 + fit + (explore ? 1 - p : p) * 0.6 + noise(inp.seed, s.id) * 0.35;
  };
  const per = stopsPerDay(inp.type);
  const R = RADIUS[inp.city];
  const used = new Set<number>();
  // A pick also uses up its twins under 600 m away (Lotte World and Lotte World Mall are one visit).
  const take = (s: PlanSpot) => pool.forEach((o) => (o.id === s.id || km(o, s) < 0.6) && used.add(o.id));
  const days: Stop[][] = [];

  for (let d = 0; d < Math.min(inp.days, MAX_DAYS); d++) {
    const left = pool.filter((s) => !used.has(s.id));
    if (left.length < 2) break;
    const must = d === 0 && inp.must ? spots.find((s) => s.slug === inp.must) : undefined;
    const anchor = must ?? left.reduce((a, b) => (pref(b) > pref(a) ? b : a));
    const picks = [anchor];
    used.add(anchor.id);
    take(anchor);
    while (picks.length < per) {
      const center = { lat: picks.reduce((a, s) => a + s.lat, 0) / picks.length, lng: picks.reduce((a, s) => a + s.lng, 0) / picks.length };
      const score = (c: PlanSpot) => {
        const same = picks.filter((p) => p.cat === c.cat).length;
        return pref(c) - (km(c, center) / R) * 0.6 - same * 0.5;
      };
      const cands = pool.filter((c) => !used.has(c.id));
      const near = cands.filter((c) => km(c, center) <= R * 2.5);
      const from = near.length ? near : cands;
      if (!from.length) break;
      const next = from.reduce((a, b) => (score(b) > score(a) ? b : a));
      picks.push(next);
      take(next);
    }
    days.push(orderDay(picks, inp));
  }
  return days;
}
