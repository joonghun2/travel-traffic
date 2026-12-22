'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { kstToday } from '@/lib/kstDate';

/**
 * Pages are cached, so the first visitor after midnight can get one that still says "today" for
 * yesterday. That visit makes the server rebuild the page; fetch the new one a few seconds later.
 */
export default function FreshDay({ ymd }: { ymd: string }) {
  const router = useRouter();
  useEffect(() => {
    if (kstToday() === ymd) return;
    const timer = setTimeout(() => router.refresh(), 5000);
    return () => clearTimeout(timer);
  }, [router, ymd]);
  return null;
}
