'use client';

import { Lang } from '@/types';
import { TOP_TICKET_SLUG, klookSpotLink } from '@/lib/affiliate';

// Large ticket button right under the live score. Only for pages where the ticket is what most visitors
// need next (Lotte World: about half of all page views). GoingTodayCard leaves its own ticket row out there.

const COPY: Record<Lang, { title: string; sub: string; disclosure: string }> = {
  ko: { title: '롯데월드 입장권 가격 보기', sub: 'Klook에서 날짜별 가격 확인', disclosure: '제휴 링크예요. 예약하시면 사이트가 작은 수수료를 받지만, 가격은 똑같아요.' },
  en: { title: 'See Lotte World ticket prices', sub: 'Check your date on Klook', disclosure: 'Affiliate link: we may earn a small commission at no extra cost to you.' },
  ja: { title: 'ロッテワールドのチケット料金を見る', sub: 'Klookで日付ごとの料金を確認', disclosure: 'アフィリエイトリンクです。当サイトに手数料が入ることがありますが、料金は変わりません。' },
  'zh-cn': { title: '查看乐天世界门票价格', sub: '在 Klook 查看所选日期', disclosure: '推广链接：本站可能获得少量佣金，价格不变。' },
  'zh-tw': { title: '查看樂天世界門票價格', sub: '在 Klook 查看所選日期', disclosure: '推廣連結：本站可能獲得少量佣金，價格不變。' },
};

export default function TicketButton({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const subId = `${TOP_TICKET_SLUG}-top-ticket`;
  return (
    <div className="mt-4">
      <a
        href={klookSpotLink(TOP_TICKET_SLUG, 'Lotte World Adventure ticket', lang, subId)}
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
