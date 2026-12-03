import { COUPANG_DISCLOSURE } from '@/lib/coupang';

/**
 * Goes right above the Coupang ad box, never anywhere else and never with Kakao ads, in striking text: Coupang's guide (partners.coupang.com/#announcements/160)
 * counts a notice under a link or banner as a violation. Not at the top of the page, and worded for the links only:
 * the crowd data and the rest of the page are not sponsored.
 */
export default function CoupangNotice() {
  return <p className="text-sm font-bold leading-relaxed text-blue-700 dark:text-blue-300">{COUPANG_DISCLOSURE}</p>;
}
