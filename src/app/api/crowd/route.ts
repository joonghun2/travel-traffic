import { NextResponse } from 'next/server';
import { getCrowdSnapshot } from '@/lib/crowdSnapshot';

// Node runtime: the Seoul Open API is plain http on port 8088.
export const runtime = 'nodejs';
// Run next to the Seoul API (Vercel Seoul region).
export const preferredRegion = 'icn1';
// Never prerendered: a build-time copy holds only estimates and was served as the answer for minutes after each deploy.
// The CDN keeps each answer for 10 minutes instead (Seoul publishes every 5 minutes, about 30 minutes behind),
// so visitors polling every minute rarely reach the function and there are no ISR writes.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { spots, liveCount, fetchedAt, issue, keyCandidates } = await getCrowdSnapshot();
    // Estimates (Seoul API down) and readings left over from a quiet period are kept for a minute only;
    // the snapshot refreshes itself in the background meanwhile.
    const fresh = liveCount > 0 && fetchedAt !== null && Date.now() - Date.parse(fetchedAt) < 15 * 60_000;

    return NextResponse.json(
      {
        timestamp: new Date().toISOString(),
        city: 'seoul',
        count: spots.length,
        dataSource: {
          seoul:
            liveCount > 0
              ? {
                  type: 'LIVE_API',
                  provider: '서울 실시간 인구데이터',
                  spotsConnected: liveCount,
                  fetchedAt,
                }
              : {
                  type: 'SIMULATION',
                  provider: 'crowdEngine Heuristic',
                  spotsConnected: 0,
                  issue,
                  keyCandidates,
                },
        },
        spots,
      },
      {
        headers: {
          'Cache-Control': fresh ? 'public, s-maxage=600, stale-while-revalidate=600' : 'public, s-maxage=60',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (err) {
    console.error('Crowd API error:', err);
    return NextResponse.json({ error: 'Failed to compute crowd metrics' }, { status: 500 });
  }
}
