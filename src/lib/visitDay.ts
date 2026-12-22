import type { MeasuredSpot } from '@/data/measuredSpots';
import type { WeatherHour } from '@/lib/seoulWeather';
import { kstToday } from '@/lib/kstDate';

export type AdviceKey = 'rain' | 'snow' | 'cold' | 'hot' | 'fine';

/** Weather for the place's remaining hours today, or for tomorrow when fewer than three are left. */
export function nextVisitHours(weather: WeatherHour[], spot: MeasuredSpot): WeatherHour[] {
  const today = kstToday();
  const nowHour = new Date(Date.now() + 9 * 3600 * 1000).getUTCHours();
  const open = weather.filter((h) => spot.hours.includes(h.hour) && (h.date > today || h.hour >= nowHour));
  const todayHours = open.filter((h) => h.date === today);
  return todayHours.length >= 3 ? todayHours : open.filter((h) => h.date > today);
}

export function adviceFor(hours: WeatherHour[]): AdviceKey {
  if (hours.some((h) => h.kind === 'rain')) return 'rain';
  if (hours.some((h) => h.kind === 'snow')) return 'snow';
  if (hours.some((h) => h.rainChance >= 60)) return 'rain';
  if (Math.max(...hours.map((h) => h.temp)) <= 0) return 'cold';
  if (Math.max(...hours.map((h) => h.temp)) >= 33) return 'hot';
  return 'fine';
}
