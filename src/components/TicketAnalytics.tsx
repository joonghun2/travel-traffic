'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';
import { MRT, MRT_SEARCH } from '@/lib/myrealtrip';

const products = [...Object.values(MRT), ...Object.values(MRT_SEARCH)];

// Travelpayouts partner ids; their links all share one redirect host.
const PARTNERS: Record<string, string> = { '4110': 'Klook', '8310': 'Airalo' };

function providerOf(url: URL): string {
  const partner = PARTNERS[url.searchParams.get('p') ?? ''];
  if (partner) return partner;
  if (url.hostname === 'myrealt.rip') return 'MyRealTrip';
  if (/(^|\.)trip\.com$/.test(url.hostname)) return 'Trip.com';
  return url.hostname.replace(/\.tpo\.lv$/, '');
}

/** Records every ad click in Vercel Analytics: ad_click for all partners, plus product details for MyRealTrip. */
export default function TicketAnalytics() {
  useEffect(() => {
    function record(event: MouseEvent) {
      if (event.type === 'auxclick' && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[rel~="sponsored"]') : null;
      if (!link) return;
      const url = new URL(link.href, location.href);
      const placement = link.dataset.subId || url.searchParams.get('sub_id') || url.searchParams.get('trip_sub1') || 'other';
      track('ad_click', { provider: providerOf(url), placement });
      const product = products.find(p => p.href === link.href);
      if (!product) return;
      track('mrt_ticket_click', { product: product.title, product_id: product.id, placement });
    }
    document.addEventListener('click', record, true);
    document.addEventListener('auxclick', record, true);
    return () => {
      document.removeEventListener('click', record, true);
      document.removeEventListener('auxclick', record, true);
    };
  }, []);
  return null;
}
