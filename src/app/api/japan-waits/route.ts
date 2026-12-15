import { NextResponse } from 'next/server';
import { getAllParkWaits } from '@/lib/japanParks';

// Live waits for USJ and Tokyo Disney (Queue-Times.com). Never prerendered; the CDN keeps each answer for
// 5 minutes (Queue-Times refreshes every 5), so visitors rarely reach the function and there are no ISR writes.
export const dynamic = 'force-dynamic';
export const preferredRegion = 'hnd1';

export async function GET() {
  const parks = await getAllParkWaits();
  return NextResponse.json(
    { fetchedAt: new Date().toISOString(), source: 'Queue-Times.com', parks },
    { headers: { 'Cache-Control': parks.length ? 'public, s-maxage=300, stale-while-revalidate=300' : 'public, s-maxage=60' } }
  );
}
