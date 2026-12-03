import CoupangNotice from '@/components/CoupangNotice';
import { COUPANG } from '@/lib/coupang';
import { SpotCategory } from '@/types';

type Item = keyof typeof COUPANG;

const TEXT: Partial<Record<Item, { icon: string; title: string }>> = {
  powerBank: { icon: '🔋', title: '보조배터리' },
  handWarmer: { icon: '🔥', title: '붙이는 핫팩' },
  touchGloves: { icon: '🧤', title: '스마트폰 터치 장갑' },
  picnicMat: { icon: '🧺', title: '피크닉 돗자리' },
  wetWipes: { icon: '🧻', title: '휴대용 물티슈' },
  phoneTripod: { icon: '📸', title: '휴대폰 삼각대' },
  sunscreen: { icon: '🧴', title: '선크림' },
  handFan: { icon: '🌀', title: '휴대용 선풍기' },
  umbrella: { icon: '☂️', title: '초경량 접이식 우산' },
  kidsIdBracelet: { icon: '👧', title: '미아방지 팔찌' },
  travelPouch: { icon: '👝', title: '여행용 파우치·정리백' },
};

const BY_CATEGORY: Record<Exclude<SpotCategory, 'all'>, Item[]> = {
  nature: ['picnicMat', 'wetWipes'],
  palace: ['phoneTripod', 'powerBank'],
  view: ['phoneTripod', 'powerBank'],
  food: ['wetWipes', 'powerBank'],
  neighborhood: ['wetWipes', 'powerBank'],
  shopping: ['powerBank', 'umbrella'],
  attraction: ['powerBank', 'wetWipes'],
};

// Places with their own list; one seasonal item follows it.
const BY_SLUG: Record<string, Item[]> = {
  'lotte-world-theme-park-magic-island': ['powerBank', 'kidsIdBracelet'],
  'jamsil-lotte-world-mall-seokchon-lake': ['powerBank', 'phoneTripod'],
  'gimpo-airport': ['powerBank', 'travelPouch'],
};

/**
 * Korean spot pages: things to pack for this kind of place and season, sold on Coupang.
 * Below them, a Coupang banner with products it picks for the visitor.
 * Replaces Kakao AdFit on spot pages only (test from 2026-12; the map, list and play pages keep AdFit).
 * Clicks arrive in GA as affiliate_click with item_id "coupang-<slug>-<item>".
 * The only place on a page with Coupang links, so the notice appears once, right above them.
 */
export default function PackingCard({ slug, category }: { slug: string; category: Exclude<SpotCategory, 'all'> }) {
  const month = new Date(Date.now() + 9 * 3600 * 1000).getUTCMonth() + 1;
  const seasonal: Item[] =
    month >= 11 || month <= 2 ? ['handWarmer', 'touchGloves'] : month >= 6 && month <= 9 ? ['handFan', 'sunscreen'] : ['umbrella'];
  const items = [...new Set(BY_SLUG[slug] ? [...BY_SLUG[slug], ...seasonal] : [...seasonal, ...BY_CATEGORY[category]])].slice(0, 3);

  return (
    <div className="space-y-2">
      <CoupangNotice />
      <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border-2 border-blue-200 dark:border-blue-900 space-y-3">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">[광고] 가기 전에 챙기면 좋아요</h2>
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i}>
              <a
                href={COUPANG[i]}
                data-sub-id={`coupang-${slug}-${i}`}
                target="_blank"
                rel="sponsored noopener noreferrer"
                suppressHydrationWarning
                className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <span className="text-xl" aria-hidden="true">{TEXT[i]?.icon}</span>
                <span className="flex-1 text-sm font-bold text-gray-900 dark:text-white">{TEXT[i]?.title}</span>
                <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">쿠팡에서 보기 ↗</span>
              </a>
            </li>
          ))}
        </ul>
        <h3 className="pt-1 text-sm font-bold text-gray-900 dark:text-white">쿠팡 추천 상품</h3>
        {/* Dynamic banner "spot-page-interest" (고객 관심 기반 추천): Coupang picks the products from its own data. */}
        <iframe
          title="쿠팡 추천 상품 광고"
          src="https://ads-partners.coupang.com/widgets.html?id=1061803&template=carousel&trackingCode=AF7289134&subId=&width=300&height=250&tsource="
          width="300"
          height="250"
          loading="lazy"
          scrolling="no"
          referrerPolicy="unsafe-url"
          className="mx-auto block max-w-full border-0"
        />
      </section>
    </div>
  );
}
