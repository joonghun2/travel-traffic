import Link from 'next/link';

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
