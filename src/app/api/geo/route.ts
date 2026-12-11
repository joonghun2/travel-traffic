import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * The visitor's country and region, from Vercel's IP headers (e.g. JP / "13", KR / "26").
 * Only these two codes leave the server; nothing is stored. Used to pick a travel ad (flights for
 * overseas visitors, Seoul hotels for Koreans outside the Seoul area). Korean mobile IPs often
 * read as Seoul/Gyeonggi, so "Seoul" is the safe default there.
 * Outside production, ?as=JP or ?as=KR-26 fakes a location for testing.
 */
export function GET(req: NextRequest) {
  let country = req.headers.get('x-vercel-ip-country') || null;
  let region = req.headers.get('x-vercel-ip-country-region') || null;
  const as = req.nextUrl.searchParams.get('as');
  if (as && process.env.VERCEL_ENV !== 'production') [country, region = null] = as.split('-');
  return NextResponse.json({ country, region }, { headers: { 'Cache-Control': 'private, no-store' } });
}
