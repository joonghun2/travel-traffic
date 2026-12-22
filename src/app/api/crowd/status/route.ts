import { NextResponse } from 'next/server';
import { getCrowdSnapshot } from '@/lib/crowdSnapshot';

export const dynamic = 'force-dynamic';

/** Whether Seoul's scores are real readings right now; a tiny answer for the header badge on every page. */
export async function GET() {
  let live = false;
  try {
    live = (await getCrowdSnapshot()).liveCount > 0;
  } catch {}
  return NextResponse.json(
    { live },
    { headers: { 'Cache-Control': live ? 'public, s-maxage=300, stale-while-revalidate=300' : 'public, s-maxage=60' } }
  );
}
