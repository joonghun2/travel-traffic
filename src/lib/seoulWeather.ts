import { unstable_cache } from 'next/cache';
import { getSeoulApiKey } from '@/lib/seoulCityDataApi';

// Hourly weather for one official Seoul area, next 24 hours (Seoul real-time city data, WEATHER_STTS).

export interface WeatherHour {
  /** KST date YYYY-MM-DD and hour 0-23. */
  date: string;
  hour: number;
  temp: number;
  rainChance: number;
  kind: 'clear' | 'cloudy' | 'overcast' | 'rain' | 'snow';
}

type RawHour = { FCST_DT?: string; TEMP?: string; PRECPT_TYPE?: string; RAIN_CHANCE?: string; SKY_STTS?: string };

function kindOf(h: RawHour): WeatherHour['kind'] {
  const type = h.PRECPT_TYPE ?? '없음';
  if (type.includes('눈') && !type.includes('비')) return 'snow';
  if (type !== '없음' && type !== '-' && type !== '') return 'rain';
  if (h.SKY_STTS === '맑음') return 'clear';
  return h.SKY_STTS === '흐림' ? 'overcast' : 'cloudy';
}

const load = unstable_cache(
  async (areaCode: string): Promise<WeatherHour[]> => {
    const key = getSeoulApiKey();
    if (!key) throw new Error('no_key');
    const request = () =>
      fetch(`http://openapi.seoul.go.kr:8088/${key}/json/citydata/1/5/${areaCode}`, { signal: AbortSignal.timeout(6000), cache: 'no-store' });
    // Seoul's server sometimes drops a connection while the crowd readings are being fetched: try twice.
    const res = await request().catch(() => new Promise((r) => setTimeout(r, 1000)).then(request));
    const body = await res.text();
    if (!res.ok || body.startsWith('<')) throw new Error(`status ${res.status}`);
    const raw: RawHour[] = JSON.parse(body)?.CITYDATA?.WEATHER_STTS?.[0]?.FCST24HOURS ?? [];
    const hours = raw.flatMap((h) => {
      const m = h.FCST_DT?.match(/^(\d{4})(\d{2})(\d{2})(\d{2})/);
      const temp = Number.parseFloat(h.TEMP ?? '');
      if (!m || Number.isNaN(temp)) return [];
      return [{ date: `${m[1]}-${m[2]}-${m[3]}`, hour: Number(m[4]), temp: Math.round(temp), rainChance: Number(h.RAIN_CHANCE) || 0, kind: kindOf(h) }];
    });
    if (!hours.length) throw new Error('empty');
    return hours;
  },
  ['seoul-weather-v1'],
  { revalidate: 1800 }
);

/** The next 24 hours, or null when Seoul's server does not answer. Not called during `next build`. */
export async function getSeoulWeather(areaCode: string): Promise<WeatherHour[] | null> {
  if (process.env.NEXT_PHASE === 'phase-production-build') return null;
  return load(areaCode).catch(() => {
    // The error may contain the request URL, which includes the key: never log it.
    console.warn('Seoul weather unavailable');
    return null;
  });
}
