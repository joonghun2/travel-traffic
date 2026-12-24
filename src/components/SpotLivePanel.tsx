'use client';

import React, { useEffect, useState } from 'react';
import { CrowdStatus, LiveSpotMetric } from '@/types';
import { useTranslation } from '@/lib/i18n/context';
import ShareButton from './ShareButton';
import GoVerdict from './GoVerdict';
import UsualLine from './UsualLine';

const STATUS_STYLE: Record<CrowdStatus, { text: string; badge: string; bar: string; label: string }> = {
  relaxed: {
    text: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    bar: 'bg-emerald-500',
    label: 'card.status.relaxed',
  },
  moderate: {
    text: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    bar: 'bg-amber-500',
    label: 'card.status.moderate',
  },
  crowded: {
    text: 'text-orange-600 dark:text-orange-400',
    badge: 'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700',
    bar: 'bg-orange-500',
    label: 'card.status.crowded',
  },
  very_crowded: {
    text: 'text-rose-600 dark:text-rose-400',
    badge: 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700',
    bar: 'bg-rose-500',
    label: 'card.status.very_crowded',
  },
  packed: {
    text: 'text-rose-600 dark:text-rose-400',
    badge: 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700',
    bar: 'bg-rose-500',
    label: 'card.status.very_crowded',
  },
};

interface SpotLivePanelProps {
  initial: LiveSpotMetric;
  name: string;
  sharePath: string;
  shareImageUrl: string;
  /** Optional offer shown right under the score bar. */
  offer?: React.ReactNode;
  /** Measured average score [day of week][hour], where we have records. */
  usual?: (number | null)[][];
  /** Measured quiet time in words. */
  quiet?: string;
}

export default function SpotLivePanel({ initial, name, sharePath, shareImageUrl, offer, usual, quiet }: SpotLivePanelProps) {
  const { t, lang } = useTranslation();
  const [metric, setMetric] = useState(initial);
  const [spots, setSpots] = useState<LiveSpotMetric[]>([]);
  // Right after a deploy the page HTML only has a time-of-day estimate, which can be far off
  // (e.g. 87 against a real 28). Hold the numbers back until the first answer from /api/crowd.
  const [checked, setChecked] = useState(initial.isLive === true);

  useEffect(() => {
    const fetchMetric = async () => {
      try {
        const res = await fetch('/api/crowd', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const all = (data.spots as LiveSpotMetric[] | undefined) ?? [];
        const live = all.find((s) => s.id === initial.id);
        if (live) setMetric(live);
        setSpots(all);
      } catch {
      } finally {
        setChecked(true);
      }
    };
    fetchMetric();
    const interval = setInterval(fetchMetric, 60000);
    return () => clearInterval(interval);
  }, [initial.id]);

  const style = STATUS_STYLE[metric.status] || STATUS_STYLE.moderate;
  const trend = metric.trend || 'stable';
  const shareText = t('share.text')
    .replace('{name}', name)
    .replace('{score}', String(metric.currentScore))
    .replace('{status}', t(style.label));

  if (!checked) {
    return (
      <section aria-busy="true" className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs">
        <h2 className="text-sm font-bold text-gray-700 dark:text-gray-200">{t('spot.liveNow')}</h2>
        <p className="mt-3 text-6xl font-black text-gray-300 dark:text-gray-700 animate-pulse" aria-hidden="true">
          ··
        </p>
        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full mt-4" />
        {offer}
      </section>
    );
  }

  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs">
      <GoVerdict metric={metric} spots={spots} lang={lang} quiet={quiet} />
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-gray-700 dark:text-gray-200">{t('spot.liveNow')}</h2>
        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${style.badge}`}>
          <span className={`inline-block w-2 h-2 rounded-full ${style.bar}`} aria-hidden="true" />
          {t(style.label)}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-1">
          <span className={`text-6xl font-black tabular-nums tracking-tight ${style.text}`}>{metric.currentScore}</span>
          <span className="text-sm font-bold text-gray-400 dark:text-gray-500">/100</span>
        </div>
        <div className="text-right">
          <span className="block text-[11px] font-semibold text-gray-500 dark:text-gray-400">{t('card.waitTime')}</span>
          <span className="text-lg font-extrabold text-gray-900 dark:text-white">
            ⏱️ {t('card.approx')} {metric.waitTimeMinutes}
            {t('card.waitMins')}
          </span>
        </div>
      </div>

      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full mt-4 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
          style={{ width: `${Math.min(100, Math.max(5, metric.currentScore))}%` }}
        />
      </div>

      {usual && metric.isLive && metric.liveUpdatedAt && <UsualLine lang={lang} score={metric.currentScore} at={metric.liveUpdatedAt} usual={usual} />}

      {offer}

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span className="font-semibold">
          {/* Usual change over the next hour, from our own records; places without records say nothing. */}
          {metric.quietMeasured && `${trend === 'rising' ? '↗' : trend === 'falling' ? '↘' : '→'} ${t(`spot.trend.${trend}`)}`}
        </span>
        <span>{metric.isLive ? t('spot.updated') : ''}</span>
      </div>

      <p className="mt-2 text-[11px] text-gray-400 dark:text-gray-500">
        {metric.isLive && metric.liveUpdatedAt
          ? `${t('spot.source.live').replace('{time}', metric.liveUpdatedAt.slice(11, 16))} · ${t('spot.attribution')}`
          : t('spot.source.estimate')}
      </p>

      <ShareButton
        path={sharePath}
        title={name}
        text={shareText}
        imageUrl={shareImageUrl}
        className="mt-4 w-full"
      />
    </section>
  );
}
