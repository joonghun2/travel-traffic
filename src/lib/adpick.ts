import { KoreaCity } from '@/lib/affiliate';

// Adpick Shopping Mate links (made 2026-12-08). Each short link opens the page in the comment.
// Adpick links are opaque, so a new destination needs a new link from Adpick.
export const ADPICK = {
  /** MyRealTrip search "롯데월드" — tickets and tours. */
  mrtLotteWorld: 'https://bitl.bz/E0lpvr',
  /** MyRealTrip search "서울" — tours, tickets, activities. */
  mrtSeoul: 'https://bitl.bz/21c8Fp',
  /** Trip.com Seoul hotel list. */
  tripHotels: {
    seoul: 'https://bitl.bz/DZ34eE',
    jeju: 'https://bitl.bz/ernrRS',
    busan: 'https://bitl.bz/5X1Ugj',
  } satisfies Record<KoreaCity, string>,
};

const LOTTE_SLUGS = new Set(['lotte-world-theme-park-magic-island', 'jamsil-lotte-world-mall-seokchon-lake']);

/** The MyRealTrip link for a Seoul spot: Lotte World pages get the Lotte World search, others Seoul. */
export function mrtLinkFor(slug: string): { href: string; lotte: boolean } {
  const lotte = LOTTE_SLUGS.has(slug);
  return { href: lotte ? ADPICK.mrtLotteWorld : ADPICK.mrtSeoul, lotte };
}

/** Required notice (공정위 표시), shown only directly above the Adpick box. */
export const ADPICK_DISCLOSURE = '아래 광고는 애드픽 제휴 활동의 일환으로, 이를 통해 구매하시면 일정액의 수수료를 제공받습니다.';
