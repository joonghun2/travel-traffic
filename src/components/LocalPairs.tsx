'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CrowdStatus, LiveSpotMetric } from '@/types';
import { LOCAL_COPY } from '@/data/localPairs';
import { spotTicket } from '@/lib/affiliate';
import { useTranslation } from '@/lib/i18n/context';
import { STATUS_COLOR } from '@/lib/mapSpots';
import type { PairStop, PairView } from '@/lib/localPairs';

type Level = { score: number; status: CrowdStatus };

/** "Gyeongbokgung Palace & Gwanghwamun" -> "Gyeongbokgung Palace", to fit a card. */
const short = (name: string) => name.split(/\s*[&＆]\s*/)[0];

const km = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`);

function QuizLink() {
  const { lang, localePath } = useTranslation();
  const c = LOCAL_COPY[lang];
  return (
    <Link href={localePath('/play/travel-type')} className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white">
      <span>
        <span className="block text-sm font-bold">🧭 {c.quiz}</span>
        <span className="block text-xs text-violet-100">{c.quizSub}</span>
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

/** Home page strip: what the site is for, then each pair as a swipeable card. */
export function LocalPairStrip({ pairs }: { pairs: PairView[] }) {
  const { lang, localePath } = useTranslation();
  const c = LOCAL_COPY[lang];
  return (
    <section className="px-4 lg:px-6 pt-3 pb-1 lg:pb-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-black tracking-tight text-gray-900 dark:text-white">{c.title}</h2>
        <Link href={localePath('/local')} className="hidden sm:block shrink-0 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
          {c.more} →
        </Link>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{c.sub}</p>
      <ul className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
        {pairs.map((p) => (
          <li key={p.famous.id} className="shrink-0">
            <Link
              href={localePath(`/local#${p.famous.slug}`)}
              className="block w-56 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-blue-400"
            >
              <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                {p.famous.emoji} {short(p.famous.name)}
              </span>
              <span className="mt-0.5 block truncate text-sm font-bold text-gray-900 dark:text-white">
                → {p.local.emoji} {short(p.local.name)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Full list on /local, with live crowd levels and one booking link per famous sight. */
export function LocalPairList({ pairs }: { pairs: PairView[] }) {
  const { lang, t, localePath } = useTranslation();
  const c = LOCAL_COPY[lang];
  const [levels, setLevels] = useState<Map<number, Level>>(new Map());

  useEffect(() => {
    fetch('/api/crowd', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        const live = (d.spots as LiveSpotMetric[]).filter((s) => s.isLive);
        setLevels(new Map(live.map((s) => [s.id, { score: s.currentScore, status: s.status }])));
      })
      .catch(() => {});
  }, []);

  const row = (s: PairStop, label: string) => {
    const level = levels.get(s.id);
    return (
      <Link href={localePath(`/spot/${s.slug}`)} className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 hover:bg-gray-100 dark:hover:bg-gray-800">
        <span className="text-2xl" aria-hidden="true">{s.emoji}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[11px] font-semibold text-gray-500 dark:text-gray-400">{label}</span>
          <span className="block text-sm font-bold text-gray-900 dark:text-white">{s.name}</span>
        </span>
        {level && (
          <span className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-200">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLOR[level.status] }} aria-hidden="true" />
            {t(`card.status.${level.status}`)}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="space-y-4">
      <QuizLink />
      <ol className="space-y-4">
        {pairs.map((p) => {
          const ticket = spotTicket(p.famous.slug, p.famousEn, lang, `local-${p.famous.slug}`);
          return (
            <li
              key={p.famous.id}
              id={p.famous.slug}
              className="scroll-mt-20 p-4 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm space-y-2"
            >
              {row(p.famous, c.famous)}
              <p className="pl-5 text-xs text-gray-400">↓ {c.apart.replace('{d}', km(p.km))}</p>
              {row(p.local, c.local)}
              <p className="px-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{p.why}</p>
              {/* suppressHydrationWarning: the Travelpayouts script rewrites affiliate hrefs before React hydrates. */}
              <a
                href={ticket.href}
                data-sub-id={ticket.provider === 'Klook' ? undefined : ticket.subId}
                target="_blank"
                rel="sponsored noopener noreferrer"
                suppressHydrationWarning
                className="block p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-center text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-blue-400"
              >
                🎟️ {p.famous.name} · {c.tickets} ({ticket.provider}) ↗
              </a>
            </li>
          );
        })}
      </ol>
      <p className="text-[11px] text-gray-400">{c.disclosure}</p>
    </div>
  );
}
