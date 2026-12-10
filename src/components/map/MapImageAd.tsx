'use client';

import { CityId, Lang, SpotCategory } from '@/types';
import { LOTTE_PRODUCTS } from '@/lib/adpick';
import { KLOOK_ADS, KlookImageAd, klookAdLink } from '@/lib/affiliate';

// A banner that is plainly an ad: the label on the picture is the disclosure (no extra sentence).
const AD_LABEL: Record<Lang, string> = { ko: '광고', en: 'Ad', ja: '広告', 'zh-cn': '广告', 'zh-tw': '廣告' };
const KLOOK_CTA: Record<Lang, string> = { ko: 'Klook에서 보기', en: 'Book on Klook', ja: 'Klookで見る', 'zh-cn': '在 Klook 预订', 'zh-tw': '在 Klook 預訂' };

/** One coin per page load (the ad only renders in the browser), so the ad stays put while the visitor clicks around. */
const SHOW_ADPICK = Math.random() < 0.5;

const LOTTE_SLUGS = new Set(['lotte-world-theme-park-magic-island', 'jamsil-lotte-world-mall-seokchon-lake']);

/** The Klook product that fits the spot: its own ticket, else one that suits the kind of place. */
function matchKlook(slug: string, city: CityId, category: Exclude<SpotCategory, 'all'>): KlookImageAd {
  if (slug === 'lotte-world-theme-park-magic-island') return KLOOK_ADS.lotteWorld;
  if (slug === 'jamsil-lotte-world-mall-seokchon-lake') return KLOOK_ADS.seoulSky;
  if (slug === 'n-seoul-tower-namsan-park') return KLOOK_ADS.nSeoulTower;
  if (slug === 'lotte-world-adventure-busan') return KLOOK_ADS.busanLotteWorld;
  if (city === 'busan') return KLOOK_ADS.busanSkyCapsule;
  if (city === 'jeju') return KLOOK_ADS.jejuDayTour;
  if (category === 'palace') return KLOOK_ADS.hanbok;
  if (slug.includes('hangang')) return KLOOK_ADS.hanRiverCruise;
  if (category === 'view') return KLOOK_ADS.nSeoulTower;
  if (category === 'food') return KLOOK_ADS.marketFoodTour;
  return KLOOK_ADS.cityTourBus;
}

export interface Ad {
  href: string;
  subId: string;
  image: string;
  title: string;
  sub: string;
}

function pickAd(lang: Lang, city: CityId, slug: string, spotId: number, category: Exclude<SpotCategory, 'all'>): Ad {
  // Lotte World spots in Korean: half show an Adpick Lotte product, half the Klook ticket, compared by sub_id.
  if (lang === 'ko' && LOTTE_SLUGS.has(slug) && SHOW_ADPICK) {
    const p = LOTTE_PRODUCTS[spotId % LOTTE_PRODUCTS.length];
    return { href: p.href, subId: `adpick-map-${p.id}-${slug}`, image: p.image, title: p.title, sub: `${p.price.toLocaleString('ko-KR')}원~ · 마이리얼트립` };
  }
  let ad = matchKlook(slug, city, category);
  if (lang === 'ko' && !ad.ko) ad = KLOOK_ADS.cityTourBus;
  return klookPicture(ad, lang, `map-${spotId}`, `klook-map-${ad.activity.split('-')[0]}-${slug}`);
}

/** A Klook product as a picture ad: `tpSubId` goes to Travelpayouts, `subId` to GA. */
export function klookPicture(ad: KlookImageAd, lang: Lang, tpSubId: string, subId: string): Ad {
  return {
    href: klookAdLink(ad, lang, tpSubId),
    subId,
    image: ad.image,
    title: lang === 'ko' ? ad.ko ?? ad.title : ad.title,
    sub: KLOOK_CTA[lang],
  };
}

/**
 * Picture ad beside (PC) or under (mobile) the map spot card, like the old Kakao banner:
 * a Klook product that fits the spot (Korean Lotte World spots also rotate in Adpick Lotte products).
 */
export default function MapImageAd({
  lang,
  city,
  slug,
  spotId,
  category,
  compact = false,
}: {
  lang: Lang;
  city: CityId;
  slug: string;
  spotId: number;
  category: Exclude<SpotCategory, 'all'>;
  compact?: boolean;
}) {
  return <PictureAd ad={pickAd(lang, city, slug, spotId, category)} lang={lang} compact={compact} />;
}

/** The picture ad itself: the 광고/Ad label on the picture is the whole disclosure. */
export function PictureAd({ ad, lang, compact = false, alwaysLight = false }: { ad: Ad; lang: Lang; compact?: boolean; /** For pages that stay light in dark mode. */ alwaysLight?: boolean }) {
  const titleCls = alwaysLight ? 'text-slate-900' : 'text-gray-900 dark:text-white';
  const subCls = alwaysLight ? 'text-slate-500' : 'text-gray-500 dark:text-gray-400';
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
        <span className={`block text-sm font-bold line-clamp-2 ${titleCls}`}>{ad.title}</span>
        <span className={`block text-xs ${subCls}`}>{ad.sub}</span>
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
        <span className={`block text-sm font-bold line-clamp-2 ${titleCls}`}>{ad.title}</span>
        <span className={`block text-xs mt-0.5 ${subCls}`}>{ad.sub}</span>
      </span>
    </a>
  );
  return (
    <div>
      {link}
    </div>
  );
}
