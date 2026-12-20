'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CityId } from '@/types';
import { useTranslation } from '@/lib/i18n/context';
import { TP, fill } from '@/data/tripPlanText';
import { TEST_PATH, TYPES, TYPE_KEYS, TypeKey, loc } from '@/lib/travelType';
import { CITIES, DAY_OPTIONS, MAX_DAYS, PlanSpot, Stop, buildPlan, moveMinutes, relativeCrowd } from '@/lib/tripPlan';
import type { Gem } from '@/lib/tripPlanData';
import { tripHotelLink } from '@/lib/adpick';
import { koreanTicket } from '@/lib/myrealtrip';
import { hasKlookProduct, spotTicket } from '@/lib/affiliate';

type Answers = { city?: CityId; undecided?: boolean; days?: number; who?: 'S' | 's'; style?: 'E' | 'e'; pace?: 'A' | 'a' };
type Plan = { city: CityId; days: number; type: TypeKey; fromTest: boolean; weekend: boolean; seed: number; must?: string; recommended?: boolean };

const isCity = (v: string | null): v is CityId => CITIES.includes(v as CityId);
const isType = (v: string | null): v is TypeKey => TYPE_KEYS.includes(v as TypeKey);

function readUrl(): { plan?: Plan; answers: Answers; type?: TypeKey; must?: string } {
  const q = new URLSearchParams(window.location.search);
  const c = q.get('c');
  const t = q.get('t');
  const d = Number(q.get('d'));
  const must = q.get('must') ?? undefined;
  const type = isType(t) ? t : undefined;
  const answers: Answers = isCity(c) ? { city: c } : {};
  if (isCity(c) && type && d >= 1 && d <= MAX_DAYS) {
    return {
      plan: { city: c, days: d, type, fromTest: q.get('f') === '1', weekend: q.get('w') === '1', seed: Number(q.get('s')) || 0, must },
      answers,
      type,
      must,
    };
  }
  return { answers, type, must };
}

function writeUrl(p: Plan) {
  const q = new URLSearchParams({ c: p.city, d: String(p.days), t: p.type });
  if (p.fromTest) q.set('f', '1');
  if (p.weekend) q.set('w', '1');
  if (p.seed) q.set('s', String(p.seed));
  if (p.must) q.set('must', p.must);
  window.history.replaceState(null, '', `${window.location.pathname}?${q}`);
}

const btn = 'w-full p-4 rounded-2xl bg-white dark:bg-[#16171d] border-2 border-gray-100 dark:border-gray-800 hover:border-violet-400 text-left text-[15px] font-bold transition-colors';

export default function TripPlanner({ spots, gems }: { spots: PlanSpot[]; gems: Gem[] }) {
  const { lang, localePath } = useTranslation();
  const T = TP[lang];
  const [answers, setAnswers] = useState<Answers>({});
  const [type, setType] = useState<TypeKey | undefined>();
  const [must, setMust] = useState<string | undefined>();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const u = readUrl();
    setAnswers(u.answers);
    setType(u.type);
    setMust(u.must);
    if (u.plan) setPlan(u.plan);
  }, []);

  useEffect(() => {
    if (plan) writeUrl(plan);
  }, [plan]);

  // Question order; the type questions are skipped when the travel type test already gave a type.
  const steps = ['city', ...(answers.undecided ? ['vibe'] : []), 'days', ...(type ? [] : ['who', 'style', 'pace'])];
  const current = steps.find((s) => {
    if (s === 'city') return !answers.city && !answers.undecided;
    if (s === 'vibe') return !answers.city;
    if (s === 'days') return !answers.days;
    return !answers[s as 'who' | 'style' | 'pace'];
  });

  const answer = (a: Answers) => {
    const next = { ...answers, ...a };
    setAnswers(next);
    const done = next.city && next.days && (type || (next.who && next.style && next.pace));
    if (done) {
      const t = type ?? (`${next.who}${next.style}${next.pace}` as TypeKey);
      setPlan({ city: next.city!, days: next.days!, type: t, fromTest: Boolean(type), weekend: false, seed: 0, must, recommended: next.undecided });
    }
  };

  const back = () => {
    const i = steps.indexOf(current ?? '');
    const prev = steps[i - 1];
    if (!prev) return;
    if (prev === 'city') setAnswers({});
    else if (prev === 'vibe') setAnswers({ undecided: true });
    else setAnswers({ ...answers, [prev]: undefined });
  };

  const restart = () => {
    setPlan(null);
    setAnswers({});
    setType(undefined);
    setMust(undefined);
    window.history.replaceState(null, '', window.location.pathname);
  };

  if (plan) return <PlanView plan={plan} setPlan={setPlan} spots={spots} gems={gems} restart={restart} copied={copied} setCopied={setCopied} />;

  const n = steps.indexOf(current ?? '') + 1;
  const mustSpot = must ? spots.find((s) => s.slug === must) : undefined;

  return (
    <div className="space-y-5">
      <header className="text-center">
        <p className="text-3xl" aria-hidden="true">🗓️</p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">{T.title}</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{T.sub}</p>
        {mustSpot && <p className="mt-2 text-xs font-bold text-violet-600">📍 {fill(T.mustNote, { place: mustSpot.name })}</p>}
        {type && <p className="mt-1 text-xs font-bold text-violet-600">{fill(T.byType, { type: loc(TYPES[type].name, lang) })}</p>}
      </header>

      <section className="p-5 rounded-3xl bg-gray-50 dark:bg-gray-900/60 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-gray-400">
          <span>{fill(T.step, { n, total: steps.length })}</span>
          {n > 1 && (
            <button type="button" onClick={back} className="text-gray-500 hover:text-violet-600">
              {T.back}
            </button>
          )}
        </div>

        {current === 'city' && (
          <>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{T.qCity}</h2>
            {CITIES.map((c) => (
              <button key={c} type="button" className={btn} onClick={() => answer({ city: c })}>
                {c === 'seoul' ? '🏙️' : c === 'busan' ? '🌊' : '🍊'} {T.city[c]}
              </button>
            ))}
            <button type="button" className={btn} onClick={() => answer({ undecided: true })}>
              🤔 {T.undecided}
            </button>
          </>
        )}
        {current === 'vibe' && (
          <>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{T.qVibe}</h2>
            {CITIES.map((c) => (
              <button key={c} type="button" className={btn} onClick={() => answer({ city: c })}>
                {T.vibe[c]}
              </button>
            ))}
          </>
        )}
        {current === 'days' && (
          <>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{T.qDays}</h2>
            {DAY_OPTIONS.map((d) => (
              <button key={d} type="button" className={btn} onClick={() => answer({ days: d })}>
                {T.length[d - 1]}
              </button>
            ))}
          </>
        )}
        {current === 'who' && (
          <>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{T.qWho}</h2>
            <button type="button" className={btn} onClick={() => answer({ who: 's' })}>🚶 {T.whoSolo}</button>
            <button type="button" className={btn} onClick={() => answer({ who: 'S' })}>👨‍👩‍👧 {T.whoGroup}</button>
          </>
        )}
        {current === 'style' && (
          <>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{T.qStyle}</h2>
            <button type="button" className={btn} onClick={() => answer({ style: 'e' })}>⭐ {T.styleFamous}</button>
            <button type="button" className={btn} onClick={() => answer({ style: 'E' })}>🧭 {T.styleHidden}</button>
          </>
        )}
        {current === 'pace' && (
          <>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{T.qPace}</h2>
            <button type="button" className={btn} onClick={() => answer({ pace: 'a' })}>☕ {T.paceSlow}</button>
            <button type="button" className={btn} onClick={() => answer({ pace: 'A' })}>🏃 {T.paceBusy}</button>
          </>
        )}
      </section>

      {!type && (
        <Link href={localePath(TEST_PATH)} className="block text-center text-sm font-bold text-violet-600 hover:underline">
          {T.takeTest}
        </Link>
      )}
    </div>
  );
}

const CROWD_STYLE = { quiet: 'bg-emerald-50 text-emerald-700', normal: 'bg-amber-50 text-amber-700', busy: 'bg-red-50 text-red-600' };
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

function PlanView({
  plan,
  setPlan,
  spots,
  gems,
  restart,
  copied,
  setCopied,
}: {
  plan: Plan;
  setPlan: (p: Plan) => void;
  spots: PlanSpot[];
  gems: Gem[];
  restart: () => void;
  copied: boolean;
  setCopied: (v: boolean) => void;
}) {
  const { lang, localePath } = useTranslation();
  const T = TP[lang];
  const days = useMemo(() => buildPlan(spots, plan), [spots, plan]);
  const cityName = T.city[plan.city];
  const typeName = loc(TYPES[plan.type].name, lang);
  const naverFirst = lang === 'ko' || lang === 'zh-cn' || lang === 'zh-tw';
  const foodLink = (s: PlanSpot) =>
    naverFirst
      ? `https://map.naver.com/p/search/${encodeURIComponent(`${s.name} 맛집`)}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`restaurants near ${s.en}`)}`;
  const myGems = gems.filter((g) => g.type === plan.type && g.city === plan.city);
  const klookStops = days.flat().filter((s) => hasKlookProduct(s.spot.slug) || (lang === 'ko' && koreanTicket(s.spot.slug)));
  const showBooking = plan.days >= 2 || klookStops.length > 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const move = (s: Stop) => {
    if (s.moveKm === undefined) return null;
    const m = moveMinutes(plan.city, s.moveKm);
    return fill(T[m.mode], { m: m.min });
  };

  return (
    <div className="space-y-5">
      <header>
        {plan.recommended && <p className="text-xs font-bold text-violet-600">✨ {fill(T.recommended, { city: cityName })}</p>}
        <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
          {fill(T.planTitle, { city: cityName, length: T.length[plan.days - 1] })}
        </h1>
        <p className="mt-1 text-sm font-semibold text-gray-500 dark:text-gray-400">
          {fill(plan.fromTest ? T.byType : T.byAnswers, { type: typeName })}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CITIES.filter((c) => c !== plan.city).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setPlan({ ...plan, city: c, must: undefined, recommended: false, seed: 0 })}
              className="px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200"
            >
              {T.city[c]} →
            </button>
          ))}
          {plan.city === 'seoul' && (
            <div className="ml-auto flex rounded-full bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-bold">
              {[false, true].map((w) => (
                <button
                  key={String(w)}
                  type="button"
                  onClick={() => setPlan({ ...plan, weekend: w })}
                  className={`px-3 py-1 rounded-full ${plan.weekend === w ? 'bg-white dark:bg-gray-700 shadow-2xs text-violet-700 dark:text-violet-300' : 'text-gray-500'}`}
                >
                  {w ? T.weekend : T.weekday}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {days.map((stops, di) => (
        <section key={di} className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs">
          <h2 className="text-lg font-black text-violet-700 dark:text-violet-300">{fill(T.dayN, { n: di + 1 })}</h2>
          <ol className="mt-3 space-y-1">
            {stops.map((s, i) => (
              <li key={s.spot.id}>
                {move(s) && <p className="pl-14 py-1 text-[11px] text-gray-400">↓ {move(s)}</p>}
                <div className="flex gap-3">
                  <span className="w-11 shrink-0 pt-0.5 text-sm font-black tabular-nums text-gray-900 dark:text-white">{hh(s.hour)}</span>
                  <div className="min-w-0 flex-1 pb-2">
                    <p className="text-[15px] font-extrabold text-gray-900 dark:text-white">
                      <span aria-hidden="true">{s.spot.emoji}</span> {s.spot.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
                      {(() => {
                        const level = relativeCrowd(s.spot, s.hour, plan.weekend);
                        return level && <span className={`px-2 py-0.5 rounded-full ${CROWD_STYLE[level]}`}>{T[level]}</span>;
                      })()}
                      <Link href={localePath(`/spot/${s.spot.slug}`)} className="text-violet-600 dark:text-violet-400 hover:underline">
                        {plan.city === 'seoul' ? T.crowdPage : T.forecastPage} →
                      </Link>
                    </div>
                  </div>
                </div>
                {(i === 0 || i === stops.length - 1) && (
                  <p className="pl-14 py-1 text-xs text-gray-500 dark:text-gray-400">
                    🍽️ {i === 0 ? T.lunch : T.dinner} ·{' '}
                    <a href={foodLink(s.spot)} target="_blank" rel="noopener noreferrer" className="font-bold underline">
                      {T.findFood}
                    </a>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}

      <div className="grid grid-cols-2 gap-2 text-sm font-bold">
        {plan.days < MAX_DAYS && (
          <button type="button" onClick={() => setPlan({ ...plan, days: plan.days + 1 })} className="p-3 rounded-2xl bg-violet-600 text-white">
            {T.addDay}
          </button>
        )}
        {plan.days > 1 && (
          <button type="button" onClick={() => setPlan({ ...plan, days: plan.days - 1 })} className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
            {T.removeDay}
          </button>
        )}
        <button type="button" onClick={() => setPlan({ ...plan, seed: plan.seed + 1 })} className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
          {T.shuffle}
        </button>
        <button type="button" onClick={copy} className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
          {copied ? T.copied : T.share}
        </button>
      </div>

      {myGems.length > 0 && (
        <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-3">
          <h2 className="text-base font-extrabold text-gray-900 dark:text-white">💎 {T.gems}</h2>
          {myGems.map((g) => (
            <div key={g.id}>
              <p className="text-sm font-bold text-gray-900 dark:text-white">{g.name}</p>
              <p className="text-xs text-gray-600 dark:text-gray-300">{g.why}</p>
              <a
                href={naverFirst ? `https://map.naver.com/p/search/${encodeURIComponent(g.q)}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(g.q)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-violet-600 underline"
              >
                📍 {T.map}
              </a>
            </div>
          ))}
        </section>
      )}

      {showBooking && (
        <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-2">
          <p className="text-right text-[11px] text-gray-400">{T.ad}</p>
          {plan.days >= 2 && (
            <a
              href={tripHotelLink(plan.city, lang, 'cepplanhotel')}
              target="_blank"
              rel="sponsored noopener noreferrer"
              data-sub-id={`plan-hotel-${plan.city}`}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-gray-100 dark:border-gray-800"
            >
              <span>
                <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">🏨 {fill(T.hotel, { city: cityName })}</span>
                <span className="block text-xs text-gray-500">{T.hotelSub}</span>
              </span>
              <span className="text-gray-400" aria-hidden="true">↗</span>
            </a>
          )}
          {klookStops.map((s) => {
            const ticket = spotTicket(s.spot.slug, s.spot.en, lang, `plan-${s.spot.slug}`);
            return (
              <a
                key={s.spot.slug}
                href={ticket.href}
                target="_blank"
                rel="sponsored noopener noreferrer"
                data-sub-id={ticket.subId}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-gray-100 dark:border-gray-800"
              >
                <span>
                  <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">🎟️ {T.tickets}</span>
                  <span className="block text-xs text-gray-500">{ticket.provider === 'Klook' ? fill(T.ticketsSub, { place: s.spot.name }) : `${s.spot.name} (${ticket.provider})`}</span>
                </span>
                <span className="text-gray-400" aria-hidden="true">↗</span>
              </a>
            );
          })}
        </section>
      )}

      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{plan.city === 'seoul' ? T.noteSeoul : T.noteForecast}</p>

      <div className="flex flex-col items-center gap-2 text-sm font-bold">
        {!plan.fromTest && (
          <Link href={localePath(TEST_PATH)} className="text-violet-600 hover:underline">
            {T.takeTest}
          </Link>
        )}
        <button type="button" onClick={restart} className="text-gray-500 hover:underline">
          {T.restart}
        </button>
      </div>
    </div>
  );
}

