import Link from 'next/link';
import Image from 'next/image';
import { Lang } from '@/types';
import { localizePath } from '@/lib/i18n/routing';
import { BF_TEXT, busanFoodImage } from '@/data/busanFood';

/** Small link from Busan spot pages to the Busan Food Olympics quiz, which had almost no way in (2026-12-11). */
export default function BusanFoodPromo({ lang }: { lang: Lang }) {
  const text = BF_TEXT[lang];
  return (
    <Link
      href={localizePath('/play/busan-food-olympics', lang)}
      className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-gray-900 border border-sky-200 dark:border-sky-900/60 hover:border-sky-400 transition-colors"
    >
      <span className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0">
        <Image src={busanFoodImage('dwaeji-gukbap')} alt="" fill sizes="48px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-gray-900 dark:text-white">🥇 {text.cardTitle}</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">{text.cardSub}</span>
      </span>
      <span className="text-sky-500 shrink-0" aria-hidden="true">→</span>
    </Link>
  );
}
