import { KoreaCity } from '@/lib/affiliate';
import { ADPICK, ADPICK_DISCLOSURE, mrtLinkFor } from '@/lib/adpick';

const CITY: Record<KoreaCity, string> = { seoul: '서울', jeju: '제주', busan: '부산' };

const rowCls =
  'flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors';

function Row({ href, subId, icon, title, sub }: { href: string; subId: string; icon: string; title: string; sub: string }) {
  // data-sub-id: the GA affiliate_click listener reads it (Adpick short links carry no sub_id).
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

/**
 * Korean pages only: Adpick links (MyRealTrip tours/tickets for Seoul, Trip.com hotels for every city).
 * The notice sits directly above the box and nowhere else on the page.
 */
export default function AdpickBox({ slug, city = 'seoul' }: { slug: string; city?: KoreaCity }) {
  const mrt = city === 'seoul' ? mrtLinkFor(slug) : null;
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold leading-relaxed text-blue-700 dark:text-blue-300">{ADPICK_DISCLOSURE}</p>
      <section className="p-4 rounded-3xl border-2 border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 space-y-2">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">[광고] 여행 예약</h2>
        {mrt && (
          <Row
            href={mrt.href}
            subId={`adpick-mrt-${slug}`}
            icon="🎟️"
            title={mrt.lotte ? '롯데월드 입장권·투어 보기' : '서울 투어·입장권 보기'}
            sub="마이리얼트립"
          />
        )}
        <Row
          href={ADPICK.tripHotels[city]}
          subId={`adpick-hotel-${slug}`}
          icon="🏨"
          title={`${CITY[city]} 호텔 찾기`}
          sub="트립닷컴"
        />
      </section>
    </div>
  );
}
