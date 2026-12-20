'use client';

import { Lang } from '@/types';
import { TOP_TICKET_SLUG, spotTicket } from '@/lib/affiliate';

// Large ticket button right under the live score. Only for pages where the ticket is what most visitors
// need next (Lotte World: about half of all page views). GoingTodayCard leaves its own ticket row out there.

const COPY: Record<Lang, { title: string; sub: string; disclosure: string }> = {
  ko: { title: '롯데월드 입장권 가격 보기', sub: '마이리얼트립에서 종합이용권 확인', disclosure: '광고' },
  en: { title: 'See Lotte World ticket prices', sub: 'Check your date on Klook', disclosure: 'Ad' },
  ja: { title: 'ロッテワールドのチケット料金を見る', sub: 'Klookで日付ごとの料金を確認', disclosure: '広告' },
  'zh-cn': { title: '查看乐天世界门票价格', sub: '在 Klook 查看所选日期', disclosure: '广告' },
  'zh-tw': { title: '查看樂天世界門票價格', sub: '在 Klook 查看所選日期', disclosure: '廣告' },
};

export default function TicketButton({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const { href, subId } = spotTicket(TOP_TICKET_SLUG, 'Lotte World Adventure ticket', lang, `${TOP_TICKET_SLUG}-top-ticket`);
  return (
    <div className="mt-4">
      <a
        href={href}
        data-sub-id={lang === 'ko' ? subId : undefined}
        target="_blank"
        rel="sponsored noopener noreferrer"
        suppressHydrationWarning
        onClick={() => window.gtag?.('event', 'ticket_click', { item_id: subId, language: lang })}
        className="flex items-center justify-between gap-3 min-h-14 px-4 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white transition-colors"
      >
        <span>
          <span className="block text-base font-bold">🎟️ {c.title}</span>
          <span className="block text-xs text-violet-100">{c.sub}</span>
        </span>
        <span aria-hidden="true">↗</span>
      </a>
      <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">{c.disclosure}</p>
    </div>
  );
}
