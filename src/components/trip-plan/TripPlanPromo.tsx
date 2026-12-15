import Link from 'next/link';
import { CityId, Lang } from '@/types';
import { localizePath } from '@/lib/i18n/routing';
import { TP, tripPlanHref } from '@/data/tripPlanText';

/** Small card under a spot page: opens the trip planner with this city chosen and this spot on day 1. */
export default function TripPlanPromo({ lang, city, slug }: { lang: Lang; city: CityId; slug: string }) {
  const T = TP[lang];
  return (
    <Link
      href={localizePath(tripPlanHref({ c: city, must: slug }), lang)}
      className="flex items-center justify-between gap-3 p-4 rounded-3xl bg-white dark:bg-gray-900 border border-violet-100 dark:border-violet-900/50 shadow-xs hover:border-violet-300 transition-colors"
    >
      <span>
        <span className="block text-sm font-bold text-gray-900 dark:text-white">{T.promo}</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">{T.promoSub}</span>
      </span>
      <span className="text-gray-400" aria-hidden="true">→</span>
    </Link>
  );
}
