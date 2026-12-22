import Link from 'next/link';
import { japanTicketAds } from './JapanBooking';

/** Theme-park slugs whose Korean pages link to the Japan theme-park waits. */
export const JAPAN_PROMO_SLUGS = new Set(['lotte-world-theme-park-magic-island', 'lotte-world-adventure-busan']);

/** Small link card on Korean theme-park pages: the same "how long is the line" question, for USJ and Tokyo Disney. */
export default function JapanParksPromo() {
  return (
    <Link
      href="/japan"
      className="flex items-center justify-between gap-3 p-4 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs hover:border-blue-300 transition-colors"
    >
      <span>
        <span className="block text-sm font-bold text-gray-900 dark:text-white">🇯🇵 일본 테마파크도 줄이 궁금하다면</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">USJ·도쿄 디즈니 지금 대기시간 보기</span>
      </span>
      <span className="text-gray-400" aria-hidden="true">→</span>
    </Link>
  );
}

/** Klook Japan tickets on the Seoul Lotte World page: its visitors who went to Klook booked Japan trips, not Lotte World. */
export function JapanTicketAds() {
  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs space-y-2">
      <h2 className="flex items-center justify-between text-base font-bold text-gray-900 dark:text-white">
        <span>일본 테마파크도 계획 중이라면</span>
        <span className="text-[11px] font-normal text-gray-500 dark:text-gray-400">광고</span>
      </h2>
      {japanTicketAds('lotte-japan').map((r) => (
        <a
          key={r.subId}
          href={r.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-sub-id={r.subId}
          className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
          suppressHydrationWarning
        >
          <span>
            <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">
              {r.icon} {r.title}
            </span>
            <span className="block text-xs text-gray-500 dark:text-gray-400">{r.sub}</span>
          </span>
          <span className="text-gray-400" aria-hidden="true">↗</span>
        </a>
      ))}
    </section>
  );
}
