import Link from 'next/link';
import { Lang } from '@/types';
import { LOCAL_COPY } from '@/data/localPairs';
import { localizePath } from '@/lib/i18n/routing';
import { localPairs } from '@/lib/localPairs';

/** On a spot page: the local neighbourhood next to a famous sight, or the other way round. */
export default function LocalPairCard({ lang, spotId }: { lang: Lang; spotId: number }) {
  const pair = localPairs(lang).find((p) => p.famous.id === spotId || p.local.id === spotId);
  if (!pair) return null;
  const c = LOCAL_COPY[lang];
  const onFamous = pair.famous.id === spotId;
  const other = onFamous ? pair.local : pair.famous;
  return (
    <section className="p-5 rounded-3xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 space-y-3">
      <h2 className="text-base font-bold text-gray-900 dark:text-white">{onFamous ? c.next : c.before}</h2>
      <Link href={localizePath(`/spot/${other.slug}`, lang)} className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-gray-900">
        <span className="text-2xl" aria-hidden="true">{other.emoji}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-gray-900 dark:text-white">{other.name}</span>
          {onFamous && <span className="block mt-0.5 text-xs leading-relaxed text-gray-600 dark:text-gray-300">{pair.why}</span>}
        </span>
        <span className="text-gray-400" aria-hidden="true">→</span>
      </Link>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
        <Link href={localizePath('/local', lang)} className="hover:underline">{c.more} →</Link>
        <Link href={localizePath('/play/travel-type', lang)} className="hover:underline">🧭 {c.quiz} →</Link>
      </div>
    </section>
  );
}
