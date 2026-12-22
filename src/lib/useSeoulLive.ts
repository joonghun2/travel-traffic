'use client';

import { useEffect, useState } from 'react';

// Shared by every header in the tab, so moving between pages doesn't ask again within a minute.
let last: { at: number; live: Promise<boolean | null> } | null = null;

function check(): Promise<boolean | null> {
  if (!last || Date.now() - last.at > 60_000) {
    last = {
      at: Date.now(),
      live: fetch('/api/crowd/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => (typeof d?.live === 'boolean' ? d.live : null))
        .catch(() => null),
    };
  }
  return last.live;
}

/**
 * Whether Seoul's scores are real readings (true) or estimates because the city's server is down (false);
 * null until that is known, so nobody sees LIVE on estimates.
 * Pass `known` when the page already has the answer; `enabled` false skips the check.
 */
export function useSeoulLive(known: boolean | undefined, enabled: boolean): boolean | null {
  const [live, setLive] = useState<boolean | null>(null);
  const ask = enabled && known === undefined;
  useEffect(() => {
    if (!ask) return;
    let on = true;
    check().then((v) => on && setLive(v));
    return () => {
      on = false;
    };
  }, [ask]);
  return known ?? live;
}
