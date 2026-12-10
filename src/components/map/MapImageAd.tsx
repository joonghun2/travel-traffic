'use client';

import { CityId, Lang } from '@/types';
import { LOTTE_PRODUCTS } from '@/lib/adpick';
import { KLOOK_IMAGE_ADS, klookActivityLink } from '@/lib/affiliate';

// A banner that is plainly an ad: the label on the picture is the disclosure (no extra sentence).
const AD_LABEL: Record<Lang, string> = { ko: '광고', en: 'Ad', ja: '広告', 'zh-cn': '广告', 'zh-tw': '廣告' };
const KLOOK_CTA: Record<Lang, string> = { ko: 'Klook에서 보기', en: 'Book on Klook', ja: 'Klookで見る', 'zh-cn': '在 Klook 预订', 'zh-tw': '在 Klook 預訂' };

interface Ad {
  href: string;
  subId: string;
  image: string;
  title: string;
  sub: string;
}

function pickAd(lang: Lang, city: CityId, slug: string, spotId: number): Ad {
  const subId = `map-${spotId}`;
  // Korean: half the spots show Klook, half Adpick (by spot id), so the two can be compared by sub_id.
  // Klook is the only partner with bookings so far: Korean visitors who click it book trips abroad later.
  if (lang === 'ko' && spotId % 2 === 1) {
    const p = LOTTE_PRODUCTS[spotId % LOTTE_PRODUCTS.length];
    return { href: p.href, subId: `adpick-map-${p.id}-${slug}`, image: p.image, title: p.title, sub: `${p.price.toLocaleString('ko-KR')}원~ · 마이리얼트립` };
  }
  const seoul = KLOOK_IMAGE_ADS.filter((a) => a.slug !== 'lotte-world-adventure-busan');
  const ad =
    KLOOK_IMAGE_ADS.find((a) => a.slug === slug) ??
    (city === 'busan' ? KLOOK_IMAGE_ADS.find((a) => a.slug === 'lotte-world-adventure-busan')! : seoul[spotId % seoul.length]);
  return { href: klookActivityLink(ad.slug, lang, subId), subId: `klook-map-${ad.slug}`, image: ad.image, title: lang === 'ko' ? ad.ko : ad.title, sub: KLOOK_CTA[lang] };
}

/**
 * Picture ad beside (PC) or under (mobile) the map spot card, like the old Kakao banner:
 * Korean → Klook or an Adpick (MyRealTrip) product by spot, other languages → a Klook product.
 */
export default function MapImageAd({ lang, city, slug, spotId, compact = false }: { lang: Lang; city: CityId; slug: string; spotId: number; compact?: boolean }) {
  const ad = pickAd(lang, city, slug, spotId);
  const label = (
    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">{AD_LABEL[lang]}</span>
  );
  // Plain img: the picture comes straight from the shop's CDN, unedited (no Vercel image optimisation).
  const link = compact ? (
    <a href={ad.href} target="_blank" rel="sponsored noopener noreferrer" data-sub-id={ad.subId} className="flex items-center gap-3 w-full max-w-[360px] mx-auto">
      <span className="relative shrink-0 w-[120px] h-[68px] rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ad.image} alt="" className="w-full h-full object-cover" />
        {label}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-gray-900 dark:text-white line-clamp-2">{ad.title}</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">{ad.sub}</span>
      </span>
    </a>
  ) : (
    <a href={ad.href} target="_blank" rel="sponsored noopener noreferrer" data-sub-id={ad.subId} className="block">
      <span className="relative block aspect-[1200/630] bg-gray-100 dark:bg-gray-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ad.image} alt="" className="w-full h-full object-cover" />
        {label}
      </span>
      <span className="block p-3">
        <span className="block text-sm font-bold text-gray-900 dark:text-white line-clamp-2">{ad.title}</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">{ad.sub}</span>
      </span>
    </a>
  );
  return (
    <div>
      {link}
    </div>
  );
}
