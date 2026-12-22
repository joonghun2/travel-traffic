'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';
import { MRT, MRT_SEARCH } from '@/lib/myrealtrip';

const products = [...Object.values(MRT), ...Object.values(MRT_SEARCH)];

export default function TicketAnalytics() {
  useEffect(() => {
    function record(event: MouseEvent) {
      if (event.type === 'auxclick' && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[rel~="sponsored"]') : null;
      if (!link) return;
      const product = products.find(p => p.href === link.href);
      if (!product) return;
      track('mrt_ticket_click', {
        product: product.title,
        product_id: product.id,
        placement: link.dataset.subId || 'other',
      });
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
