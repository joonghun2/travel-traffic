// Live ride waits for Japanese theme parks from Queue-Times.com (free Real Time API, refreshed every 5 minutes).
// Terms: every page that shows these numbers must show a prominent "Powered by Queue-Times.com" link.
// The numbers are the parks' own posted waits as Queue-Times collects them.

export type ParkId = 'usj' | 'tokyo-disneyland' | 'tokyo-disneysea';

export interface Park {
  id: ParkId;
  /** Queue-Times park id (https://queue-times.com/parks.json, checked 2026-12-15). */
  qtId: number;
  name: string;
  short: string;
  emoji: string;
  /** The Korean page that shows this park. */
  page: '/japan/usj' | '/japan/tokyo-disney';
}

export const PARKS: Park[] = [
  { id: 'usj', qtId: 284, name: '유니버설 스튜디오 재팬', short: 'USJ', emoji: '🎢', page: '/japan/usj' },
  { id: 'tokyo-disneyland', qtId: 274, name: '도쿄 디즈니랜드', short: '디즈니랜드', emoji: '🏰', page: '/japan/tokyo-disney' },
  { id: 'tokyo-disneysea', qtId: 275, name: '도쿄 디즈니씨', short: '디즈니씨', emoji: '🌋', page: '/japan/tokyo-disney' },
];

export const QUEUE_TIMES_URL = 'https://queue-times.com/';

export interface Ride {
  name: string;
  open: boolean;
  /** Posted wait in minutes; 0 for walk-ons and for rides that publish no wait. */
  wait: number;
}

export interface ParkWaits {
  id: ParkId;
  rides: Ride[];
  openCount: number;
  /** Average posted wait of open rides that publish one, rounded; null when none do (park closed). */
  avgWait: number | null;
  maxWait: number | null;
  /** Latest ride update from Queue-Times (ISO, UTC); null when the park reported nothing. */
  updatedAt: string | null;
}

type QtRide = { name: string; is_open: boolean; wait_time: number; last_updated: string };
type QtPark = { lands: { rides: QtRide[] }[]; rides: QtRide[] };

/** One park's current waits. Throws when Queue-Times does not answer. */
export async function getParkWaits(park: Park): Promise<ParkWaits> {
  const res = await fetch(`https://queue-times.com/parks/${park.qtId}/queue_times.json`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`queue-times ${park.qtId}: ${res.status}`);
  const data = (await res.json()) as QtPark;
  const raw = [...data.lands.flatMap((l) => l.rides), ...data.rides];
  const rides = raw.map((r) => ({ name: r.name, open: r.is_open, wait: r.wait_time ?? 0 }));
  const waits = rides.filter((r) => r.open && r.wait > 0).map((r) => r.wait);
  const updatedAt = raw.reduce<string | null>((max, r) => (r.last_updated && (!max || r.last_updated > max) ? r.last_updated : max), null);
  return {
    id: park.id,
    rides,
    openCount: rides.filter((r) => r.open).length,
    avgWait: waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : null,
    maxWait: waits.length ? Math.max(...waits) : null,
    updatedAt,
  };
}

/** All parks; a park whose request failed is left out rather than failing the rest. */
export async function getAllParkWaits(): Promise<ParkWaits[]> {
  const results = await Promise.allSettled(PARKS.map(getParkWaits));
  return results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
}
