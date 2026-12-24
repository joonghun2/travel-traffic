import { koreanTicket } from '@/lib/myrealtrip';
import { KoreaCity } from '@/lib/affiliate';
import { LOTTE_PRODUCTS, PRICES_CHECKED, mrtLinkFor, tripHotelLink } from '@/lib/adpick';

const CITY: Record<KoreaCity, string> = { seoul: '서울', jeju: '제주', busan: '부산' };

const rowCls =
  'flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors';

function Row({ href, subId, icon, title, sub }: { href: string; subId: string; icon: string; title: string; sub: string }) {
  // data-sub-id: the GA affiliate_click listener reads it (MyRealTrip short links carry no sub_id).
  return (
    <a href={href} target="_blank" rel="sponsored noopener noreferrer" data-sub-id={subId} className={rowCls}>
      <span>
        <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">
          {icon} {title}
        </span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">{sub}</span>
      </span>
      <span className="text-gray-400" aria-hidden="true">↗</span>
    </a>
  );
}

function ProductCards({ slug }: { slug: string }) {
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 -mx-1 px-1">
        {LOTTE_PRODUCTS.map((p) => (
          <a
            key={p.id}
            href={p.href}
            target="_blank"
            rel="sponsored noopener noreferrer"
            data-sub-id={`mrt-card-${p.id}-${slug}`}
            className="snap-start shrink-0 w-36 rounded-2xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
          >
            {/* Plain img: the image comes straight from MyRealTrip's CDN, unedited (no Vercel image optimisation). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.title} loading="lazy" className="w-full aspect-square object-cover bg-gray-100 dark:bg-gray-800" />
            <span className="block p-2">
              <span className="block text-xs font-bold leading-snug text-gray-800 dark:text-gray-100 line-clamp-2 min-h-[2.5em]">{p.title}</span>
              <span className="block mt-1 text-sm font-extrabold text-gray-900 dark:text-white">{p.price.toLocaleString('ko-KR')}원~</span>
              {p.note && <span className="block text-[11px] text-gray-600 dark:text-gray-300">{p.note}</span>}
              <span className="block text-[11px] text-gray-500 dark:text-gray-400">마이리얼트립</span>
            </span>
          </a>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-gray-400">가격은 {PRICES_CHECKED} 기준이며 바뀔 수 있어요.</p>
    </div>
  );
}

/**
 * Korean pages only: direct MyRealTrip links (tours/tickets for Seoul) and Trip.com Affiliate hotel links for every city.
 * The notice sits directly above the box and nowhere else on the page.
 */
export default function AdpickBox({ slug, city = 'seoul' }: { slug: string; city?: KoreaCity }) {
  const ticket = koreanTicket(slug);
  const mrt = city === 'seoul' ? mrtLinkFor(slug) : null;
  return (
    <div>
      <section className="p-4 rounded-3xl border-2 border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 space-y-2">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">[광고] 여행 예약</h2>
        {mrt?.lotte && <ProductCards slug={slug} />}
        {mrt && (
          <Row
            href={ticket && !mrt.lotte ? ticket.href : mrt.href}
            subId={ticket && !mrt.lotte ? `mrt-row-${slug}` : `mrt-more-${slug}`}
            icon="🎟️"
            title={mrt.lotte ? '롯데월드 상품 더 보기' : ticket ? `${ticket.title} 가격 보기` : '서울 투어·입장권 보기'}
            sub="마이리얼트립"
          />
        )}
        <Row
          href={tripHotelLink(city, 'ko', `cephotel${city}`)}
          subId={`trip-hotel-${slug}`}
          icon="🏨"
          title={`${CITY[city]} 호텔 찾기`}
          sub="트립닷컴"
        />
      </section>
    </div>
  );
}
