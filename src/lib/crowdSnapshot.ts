import { unstable_cache } from 'next/cache';
import { SPOTS_DATA } from '@/data/spotsData';
import { areaCodeFor } from '@/data/seoulAreaMapping';
import { LANGS } from '@/lib/i18n/routing';
import { formatHour } from '@/lib/formatHour';
import { MeasuredBrief, getMeasuredAll, usualTrend } from '@/lib/measuredAll';
import { quietText } from '@/lib/measuredText';
import { computeLiveSpotMetric } from '@/lib/crowdEngine';
import { fetchSeoulBatchData, getSeoulApiKey, seoulKeyCandidates, SeoulCityDataResult } from '@/lib/seoulCityDataApi';
import { CrowdStatus, LiveSpotMetric, LocalizedString, Spot } from '@/types';

/** Seoul publishes population data in 5-minute steps; refetch at most this often. */
export const SEOUL_REFRESH_SECONDS = 300;

interface SeoulLiveCache {
  /** Keyed by official area code (AREA_CD). */
  areas: Record<string, SeoulCityDataResult>;
  fetchedAt: string | null;
  /** Why no live data is available (never includes the key). */
  issue?: 'no_key' | 'fetch_failed' | 'build';
}

// One shared, server-side cache for all visitors: the Seoul API is called once
// per area every SEOUL_REFRESH_SECONDS, no matter how much traffic the site gets.
const getSeoulLive = unstable_cache(
  async (): Promise<SeoulLiveCache> => {
    const apiKey = getSeoulApiKey();
    if (!apiKey) return { areas: {}, fetchedAt: null, issue: 'no_key' };
    const areaCodes = SPOTS_DATA.map(areaCodeFor).filter((c): c is string => Boolean(c));
    const results = await fetchSeoulBatchData(areaCodes, apiKey);
    return {
      areas: Object.fromEntries(results),
      fetchedAt: new Date().toISOString(),
      issue: results.size === 0 ? 'fetch_failed' : undefined,
    };
  },
  ['seoul-live-ppltn-v5'],
  { revalidate: SEOUL_REFRESH_SECONDS }
);

// Build stand-in for getSeoulLive: no API call, but its revalidate gives Seoul pages the same 5 minutes.
const getSeoulDuringBuild = unstable_cache(async (): Promise<SeoulLiveCache> => ({ areas: {}, fetchedAt: null, issue: 'build' }), ['seoul-live-build'], {
  revalidate: SEOUL_REFRESH_SECONDS,
});

/** Cached Seoul readings keyed by area code (same 5-minute cache the site uses). */
export async function getSeoulLiveAreas() {
  return getSeoulLive();
}

function waitMinutesFor(category: Spot['category'], status: CrowdStatus, score: number): number {
  const multiplier = category === 'food' || category === 'shopping' ? 1.2 : 0.7;
  if (status === 'very_crowded' || status === 'packed') return Math.round((35 + ((score - 85) / 13) * 35) * multiplier);
  if (status === 'crowded') return Math.round((15 + ((score - 70) / 15) * 20) * multiplier);
  if (status === 'moderate') return Math.round((5 + ((score - 40) / 30) * 10) * multiplier);
  return Math.round((score / 40) * 5 * multiplier);
}

/** Give up on the measured facts after this long; they arrive with a later refresh. */
const MEASURED_WAIT_MS = 2500;
const briefs = () => Promise.race([getMeasuredAll(), new Promise<Record<number, MeasuredBrief>>((r) => setTimeout(() => r({}), MEASURED_WAIT_MS))]);

export interface CrowdSnapshot {
  spots: LiveSpotMetric[];
  liveCount: number;
  fetchedAt: string | null;
  issue?: SeoulLiveCache['issue'];
  /** How many env vars look like a Seoul key (count only, for diagnosing deploy config). */
  keyCandidates: number;
}

/**
 * Crowd metrics for every spot: real Seoul population data where available
 * (isLive = true), otherwise the time-of-day estimate from crowdEngine.
 */
export async function getCrowdSnapshot(): Promise<CrowdSnapshot> {
  let seoul: SeoulLiveCache;
  try {
    // Skip the API during `next build`: dozens of prerender workers would hit it at once.
    // Pages render estimates and pick up live data on their first revalidation.
    seoul = process.env.NEXT_PHASE === 'phase-production-build' ? await getSeoulDuringBuild() : await getSeoulLive();
  } catch (err) {
    console.warn('Seoul live data unavailable, using estimates:', err);
    seoul = { areas: {}, fetchedAt: null, issue: 'fetch_failed' };
  }

  const measured = await briefs();
  let liveCount = 0;
  const spots = SPOTS_DATA.map((spot) => {
    const metric: LiveSpotMetric = { ...computeLiveSpotMetric(spot), isLive: false };
    const brief = measured[spot.id];
    if (brief) {
      metric.bestTime = Object.fromEntries(LANGS.map((l) => [l, quietText(l, brief, (h) => formatHour(l, h))])) as unknown as LocalizedString;
      metric.quietMeasured = true;
      metric.trend = usualTrend(brief);
    }
    const code = areaCodeFor(spot);
    const real = code ? seoul.areas[code] : undefined;
    if (real) {
      metric.currentScore = real.score;
      metric.status = real.status;
      metric.waitTimeMinutes = waitMinutesFor(spot.category, real.status, real.score);
      metric.surgeAlert = real.score >= 90 || (metric.isPeak && real.score >= 85);
      metric.isLive = true;
      metric.liveUpdatedAt = real.updatedAt;
      liveCount++;
    }
    return metric;
  });

  return { spots, liveCount, fetchedAt: seoul.fetchedAt, issue: seoul.issue, keyCandidates: seoulKeyCandidates().length };
}
