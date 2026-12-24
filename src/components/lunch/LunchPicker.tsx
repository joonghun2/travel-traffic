'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { track } from '@vercel/analytics';
import ShareButton from '@/components/ShareButton';
import Analysis, { Core } from '@/components/lunch/Analysis';
import { SITE_URL } from '@/lib/i18n/routing';
import {
  COVER_IDS, DISHES, HERO_IDS, LUNCH_PATH, POPULAR_IDS, SITUATIONS, STYLES, WEIGHTS,
  dishById, finalists, shareImage, finderLinks,
  type Dish, type StyleId, type WeightId,
} from '@/data/lunch';
import { lunchAd } from '@/lib/lunchAds';

type Step = 'weight' | 'style' | 'situation' | 'duel' | 'analyze' | 'result';
type How = 'steps' | 'random' | 'swap' | 'friend';

const EATEN_KEY = 'lunch-eaten';
const EATEN_DAYS = 4;
const SCAN_MS = 1050;

/** Dishes marked "ate it yesterday" stay out for a few days, in this browser only. */
function loadEaten(): Record<string, number> {
  try {
    const all = JSON.parse(localStorage.getItem(EATEN_KEY) ?? '{}') as Record<string, number>;
    const limit = Date.now() - EATEN_DAYS * 86_400_000;
    return Object.fromEntries(Object.entries(all).filter(([, at]) => at > limit));
  } catch {
    return {};
  }
}

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function seasonNow(): 'summer' | 'winter' | null {
  const m = new Date().getMonth() + 1;
  if (m === 12 || m <= 2) return 'winter';
  return m >= 6 && m <= 8 ? 'summer' : null;
}

/** Splits dishes into rows that grow by one, so any count looks like a pyramid. */
function rowsOf(ids: string[], first: number): string[][] {
  const rows: string[][] = [];
  for (let i = 0, n = first; i < ids.length; i += n, n++) rows.push(ids.slice(i, i + n));
  return rows;
}

function Tile({ id, row, state }: { id: string; row: number; state: 'still' | 'in' | 'kept' | 'out' }) {
  const look = { still: '', in: 'survive-pop', kept: 'lunch-kept', out: 'lunch-fall' }[state];
  return (
    <span
      style={{ animationDelay: state === 'out' || state === 'kept' ? `${0.12 + row * 0.13}s` : undefined }}
      className={`relative block w-[15%] max-w-[64px] aspect-square rounded-xl bg-white overflow-hidden shadow-[0_4px_0_#8fa3bf] ${look}`}
    >
      <Image src={`/images/lunch/s/${id}.webp`} alt="" fill unoptimized className="object-contain p-1" />
    </span>
  );
}

/** The brain on top, the dishes still in play below, and a light that reads them row by row. */
function Pyramid({ rows, kept, still }: { rows: string[][]; kept: Set<string> | null; still: boolean }) {
  return (
    <div aria-hidden="true" className="relative flex flex-col items-center gap-2 pt-3">
      <Core size={66}>?</Core>
      <div className="relative w-full pt-3 space-y-2">
        {rows.map((row, i) => (
          <div key={row.join()} className="flex justify-center gap-1.5 w-full">
            {row.map((id) => <Tile key={id} id={id} row={i} state={kept ? (kept.has(id) ? 'kept' : 'out') : still ? 'still' : 'in'} />)}
          </div>
        ))}
        <span className={kept ? 'lunch-scan-once' : 'lunch-scan'} />
      </div>
    </div>
  );
}

const labCls = 'lunch-lab relative overflow-hidden rounded-[2rem] px-4 pt-5 pb-5 text-white';
const optionBtn =
  'min-h-[5.25rem] px-2 py-2.5 rounded-2xl bg-white/[0.07] border border-cyan-200/25 font-extrabold hover:border-cyan-300 hover:bg-white/[0.12] active:scale-[0.97] transition flex flex-col items-center justify-center gap-1.5 text-center break-keep disabled:opacity-40 disabled:pointer-events-none';
const gradientBtn = 'w-full h-14 rounded-2xl bg-gradient-to-r from-amber-300 to-orange-400 text-slate-950 text-base font-black shadow-[0_0_28px_rgba(251,191,36,.35)] active:scale-[0.98] transition disabled:opacity-40 disabled:pointer-events-none';
const plainBtn = 'h-12 rounded-2xl bg-white/10 border border-white/15 text-sm font-extrabold active:scale-[0.98] transition';

/** `invite` is the dish a colleague shared (/play/lunch/<dish>). */
export default function LunchPicker({ invite }: { invite?: string }) {
  const [step, setStep] = useState<Step>('weight');
  const [weight, setWeight] = useState<WeightId | null>(null);
  const [style, setStyle] = useState<StyleId | null>(null);
  const [situation, setSituation] = useState(SITUATIONS[0]);
  const [mood, setMood] = useState('');
  /** Question axis the player answered; null after a random pick or a friend's link. */
  const [axis, setAxis] = useState<0 | 1 | 2 | 3 | null>(null);
  const [duel, setDuel] = useState<Dish[]>([]);
  const [dish, setDish] = useState<Dish | null>(null);
  const [eaten, setEaten] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');
  const [friend, setFriend] = useState<Dish | null>(dishById(invite) ?? null);
  const [kept, setKept] = useState<Set<string> | null>(null);
  const [out, setOut] = useState('');
  const [how, setHow] = useState<How>('steps');
  const [answer, setAnswer] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const top = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    setEaten(loadEaten());
    return () => window.clearTimeout(timer.current);
  }, []);

  // Each step starts at the top, and screen readers land on the new question.
  useEffect(() => {
    if (!started.current) return;
    window.scrollTo({ top: 0 });
    top.current?.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
  }, [step, dish]);

  const fresh = useCallback((d: Dish) => !eaten[d.id], [eaten]);
  const busy = kept !== null;

  /** Reads the pyramid, drops the dishes that are out, then shows the next step. */
  const dropThen = (from: number, ids: string[], next: () => void) => {
    started.current = true;
    if (reducedMotion()) return next();
    setKept(new Set(ids));
    setOut(`${from}개 분석 → ${from - ids.length}개 탈락`);
    timer.current = window.setTimeout(() => {
      setKept(null);
      next();
    }, SCAN_MS);
  };

  const finish = (d: Dish, moodTitle: string, by: How) => {
    started.current = true;
    setDish(d);
    setStyle(d.style);
    setMood(moodTitle);
    setHow(by);
    setStep(by === 'friend' || reducedMotion() ? 'result' : 'analyze');
    track('lunch_result', { dish: d.name, how: by });
  };

  const chooseWeight = (id: WeightId) => {
    const styles = WEIGHTS.find((w) => w.id === id)!.styles;
    dropThen(DISHES.length, DISHES.filter((d) => styles.includes(d.style)).map((d) => d.id), () => {
      setWeight(id);
      setStep('style');
    });
  };

  const chooseStyle = (id: StyleId) => {
    dropThen(18, DISHES.filter((d) => d.style === id).map((d) => d.id), () => {
      setStyle(id);
      setSituation(pick(SITUATIONS.filter((s) => !s.notFor?.includes(id))));
      setStep('situation');
    });
  };

  const chooseSituation = (i: number) => {
    const two = finalists(style!, situation.axis, i, fresh);
    dropThen(6, two.map((d) => d.id), () => {
      setMood(situation.options[i].title);
      setAxis(situation.axis);
      setAnswer(situation.options[i].label);
      if (two.length === 1) return finish(two[0], situation.options[i].title, 'steps');
      setDuel(two);
      setStep('duel');
    });
  };

  const surprise = () => {
    if (busy) return;
    started.current = true;
    const pool = DISHES.filter(fresh);
    const list = pool.length ? pool : DISHES;
    // Dishes office workers name in surveys get three tickets each.
    const winner = pick(list.flatMap((d) => (POPULAR_IDS.has(d.id) ? [d, d, d] : [d])));
    setNote('');
    setAxis(null);
    finish(winner, '귀찮은 날의', 'random');
  };

  const ateIt = () => {
    if (!dish) return;
    const next = { ...eaten, [dish.id]: Date.now() };
    setEaten(next);
    try {
      localStorage.setItem(EATEN_KEY, JSON.stringify(next));
    } catch {}
    const left = DISHES.filter((d) => !next[d.id]);
    const near = (d: Dish) => Math.abs(d.fit[axis ?? 0] - dish.fit[axis ?? 0]);
    let same = left.filter((d) => d.style === dish.style);
    // Keep the swap true to the answer (a 20-minute lunch stays a quick one).
    if (axis !== null) same = same.sort((a, b) => near(a) - near(b)).slice(0, 1);
    const pool = same.length ? same : left.length ? left : DISHES.filter((d) => d.id !== dish.id);
    setNote(`${dish.name}${hasBatchim(dish.name) ? '은' : '는'} 며칠 쉬게 할게요. 대신 이건 어때요?`);
    finish(pick(pool), mood, 'swap');
  };

  const restart = () => {
    setNote('');
    setAxis(null);
    setFriend(null);
    setDish(null);
    setStep('weight');
  };

  const back = () => setStep(step === 'duel' ? 'situation' : step === 'situation' ? 'style' : 'weight');

  // ---------- Analysis ----------
  if (step === 'analyze' && dish) {
    const group = WEIGHTS.find((w) => w.styles.includes(dish.style))!;
    const crowd = (how === 'random' ? COVER_IDS.map((id) => dishById(id)!) : DISHES.filter((d) => group.styles.includes(d.style))).filter((d) => d.id !== dish.id).slice(0, 12);
    const rested = Object.keys(eaten).length;
    const lines = [
      `메뉴 ${DISHES.length}개 불러오기`,
      how === 'random' ? `직장인 인기 메뉴 ${POPULAR_IDS.size}개에 가산점` : how === 'swap' ? '비슷한 메뉴끼리 비교' : '내 답과 하나씩 맞춰 보기',
      rested ? `며칠 쉬는 메뉴 ${rested}개 빼기` : '최근에 먹은 메뉴 확인',
      '오늘의 점심 확정',
    ];
    return (
      <div ref={top} className={labCls}>
        <h1 data-focus tabIndex={-1} className="text-center text-xl font-black outline-none">점심 두뇌가 고르는 중</h1>
        <Analysis key={dish.id} dish={dish} crowd={crowd} lines={lines} ms={how === 'random' ? 3000 : 2200} onDone={() => setStep('result')} />
      </div>
    );
  }

  // ---------- Result ----------
  if (step === 'result' && dish) {
    const s = STYLES[dish.style];
    const label = `${mood} ${s.type}`;
    const trail = how === 'steps' ? [WEIGHTS.find((w) => w.styles.includes(dish.style))!.label, s.label, answer].filter(Boolean) : [];
    return (
      <div ref={top} className={`${labCls} space-y-5`}>
        {note && <p className="px-4 py-3 rounded-2xl bg-cyan-300/10 border border-cyan-300/25 text-sm font-bold text-cyan-100 break-keep" role="status">{note}</p>}
        <section key={dish.id} className="survive-pop">
          <div className="relative p-2">
            <i aria-hidden="true" className="lunch-lock" />
            <div className="relative aspect-[3/2] rounded-2xl overflow-hidden" style={{ background: s.bg }}>
              {HERO_IDS.has(dish.id) ? (
                <Image src={`/images/lunch/hero/${dish.id}.webp`} alt={dish.name} fill unoptimized priority className="object-cover" />
              ) : (
                <Image src={`/images/lunch/l/${dish.id}.webp`} alt={dish.name} fill unoptimized priority className="object-contain p-3 mix-blend-multiply" />
              )}
              <span aria-hidden="true" className="lunch-sweep" />
            </div>
          </div>
          <div className="px-2 pt-4 text-center">
            <p className="text-sm font-extrabold text-amber-300 break-keep">{label}</p>
            <h1 data-focus tabIndex={-1} className="mt-1 text-4xl font-black tracking-tight outline-none break-keep">{dish.name}</h1>
            <p className="mt-2 text-sm text-slate-300 break-keep">{dish.line}</p>
            {POPULAR_IDS.has(dish.id) && <p className="mt-3 flex justify-center"><PopularBadge /></p>}
          </div>
        </section>

        {how !== 'friend' && (
          <section className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 text-sm">
            <h2 className="font-extrabold text-cyan-200">왜 이 메뉴예요?</h2>
            {trail.length > 0 && (
              <p className="mt-2 flex flex-wrap items-center gap-1.5 font-bold">
                {trail.map((t) => <span key={t} className="px-2.5 py-1 rounded-full bg-white/10">{t}</span>)}
              </p>
            )}
            <p className="mt-2 text-slate-300 break-keep">
              {how === 'steps' && `${DISHES.length}개 → 18개 → 6개 → 2개 → 1개`}
              {how === 'random' && `${DISHES.length}개 가운데 무작위로 뽑았어요. 직장인 인기 메뉴는 세 배 더 잘 나와요.`}
              {how === 'swap' && '방금 뺀 메뉴와 가장 비슷한 쪽에서 골랐어요.'}
            </p>
          </section>
        )}

        <section>
          <h2 className="mb-2.5 text-base font-extrabold">근처 {dish.place ?? (dish.id === 'buffet' ? dish.name : `${dish.name} 맛집`)} 찾기</h2>
          <div className="space-y-2.5">
            {finderLinks(dish).map((f) => (
              <a
                key={f.id}
                href={f.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('lunch_find', { provider: f.label, dish: dish.name })}
                className="flex items-center gap-2.5 h-14 px-4 rounded-2xl bg-white/[0.07] border border-white/15 hover:border-cyan-300 active:scale-[0.99] transition"
              >
                <span aria-hidden="true" className="size-3 rounded" style={{ background: f.color }} />
                <span className="text-sm font-extrabold">{f.label}</span>
                <span className="ml-auto text-xs text-slate-300">{f.note}</span>
              </a>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={ateIt} className={plainBtn}>어제 먹었어</button>
          <ShareButton
            path={`${LUNCH_PATH}/${dish.id}`}
            title={`오늘 점심은 ${dish.name}, 콜?`}
            text={`나는 "${label}". 오늘 점심 ${dish.name} 어때?`}
            imageUrl={`${SITE_URL}${shareImage(dish.id)}`}
            label="동료에게 보내기"
            kakaoButton="콜? 메뉴 보기"
            className="!h-12 !rounded-2xl !border-0 !text-slate-950 !bg-amber-300"
          />
        </div>
        <AdCard dish={dish} />
        <button type="button" onClick={restart} className="block mx-auto px-4 py-2 text-sm font-bold text-slate-300 underline underline-offset-4">처음부터 다시 고르기</button>
      </div>
    );
  }

  // ---------- Final two ----------
  if (step === 'duel') {
    return (
      <div ref={top} className={`${labCls} space-y-5`}>
        <Head step={4} left={2} title="마지막 둘, 하나만 골라요" onBack={back} />
        <div className="relative grid grid-cols-2 gap-3">
          <span aria-hidden="true" className="absolute z-10 left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 grid place-items-center size-11 rounded-full bg-amber-300 text-slate-950 text-sm font-black shadow-[0_0_24px_rgba(251,191,36,.7)]">VS</span>
          {duel.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => finish(d, mood, 'steps')}
              className="survive-pop overflow-hidden rounded-3xl bg-white/[0.08] border-2 border-cyan-200/40 shadow-[0_0_24px_rgba(34,211,238,.2)] hover:border-amber-300 active:scale-[0.97] transition"
            >
              <span className="relative block aspect-square" style={{ background: STYLES[d.style].bg }}>
                <Image src={`/images/lunch/l/${d.id}.webp`} alt="" fill unoptimized className="object-contain p-2 mix-blend-multiply" />
                {POPULAR_IDS.has(d.id) && <span className="absolute left-2 top-2 flex rounded-full bg-[#0b1535]"><PopularBadge /></span>}
              </span>
              <span className="block px-2 py-3.5 text-lg font-black break-keep">{d.name}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => finish(pick(duel), mood, 'steps')} className={gradientBtn}>🎲 못 고르겠어, 대신 골라줘</button>
      </div>
    );
  }

  // ---------- First three questions ----------
  const styles = weight ? WEIGHTS.find((w) => w.id === weight)!.styles : [];
  const rows =
    step === 'weight'
      ? rowsOf(COVER_IDS, 2)
      : step === 'style'
        ? rowsOf(interleave(styles.map((s) => DISHES.filter((d) => d.style === s).map((d) => d.id))), 3)
        : rowsOf(DISHES.filter((d) => d.style === style).map((d) => d.id), 1);
  const season = step === 'style' ? seasonNow() : null;

  return (
    <div ref={top} className={`${labCls} space-y-4`}>
      {step === 'weight' ? (
        <div className="text-center">
          <h1 className="text-3xl font-black tracking-tight">오늘 점심, 뭐 먹지?</h1>
          <p className="mt-1 text-sm text-slate-300">메뉴 {DISHES.length}개에서 딱 하나만 남겨 드려요</p>
          {friend && (
            <button
              type="button"
              onClick={() => {
                started.current = true;
                finish(friend, '동료 말에 넘어간', 'friend');
              }}
              className="mt-4 w-full p-3 rounded-2xl bg-amber-300/10 border border-amber-300/40 flex items-center gap-3 text-left"
            >
              <span className="relative size-14 shrink-0 rounded-xl bg-white">
                <Image src={`/images/lunch/s/${friend.id}.webp`} alt="" fill unoptimized className="object-contain p-1" />
              </span>
              <span className="text-sm font-extrabold break-keep">동료가 {friend.name} 먹재요. 콜?</span>
              <span className="ml-auto shrink-0 px-3 py-1.5 rounded-full bg-amber-300 text-slate-950 text-xs font-black">콜!</span>
            </button>
          )}
        </div>
      ) : (
        <Head
          step={step === 'style' ? 2 : 3}
          left={step === 'style' ? 18 : 6}
          title={step === 'style' ? '어떤 느낌이 당겨요?' : situation.ask}
          onBack={back}
        />
      )}

      <Pyramid key={step} rows={rows} kept={kept} still={step === 'weight'} />
      <p role="status" className="!mt-2 h-5 text-center text-sm font-extrabold text-cyan-200">{kept ? out : ''}</p>

      <div className="!mt-1">
        {step === 'weight' && <h2 className="mb-2.5 text-center text-lg font-extrabold">오늘은 어떤 점심이 좋아요?</h2>}
        <div className="grid grid-cols-3 gap-2.5">
          {step === 'weight' && WEIGHTS.map((w) => (
            <button key={w.id} type="button" disabled={busy} onClick={() => chooseWeight(w.id)} className={optionBtn}>
              <span aria-hidden="true" className="text-2xl">{w.emoji}</span>{w.label}
            </button>
          ))}
          {step === 'style' && styles.map((id) => (
            <button key={id} type="button" disabled={busy} onClick={() => chooseStyle(id)} className={optionBtn}>
              <span aria-hidden="true" className="text-2xl">{STYLES[id].emoji}</span>
              <span className="text-sm">{STYLES[id].label}</span>
              {season && STYLES[id].season === season && (
                <span className="px-2 py-0.5 rounded-full bg-amber-300/20 text-[11px] text-amber-200">{season === 'winter' ? '겨울 추천' : '여름 추천'}</span>
              )}
            </button>
          ))}
          {step === 'situation' && situation.options.map((o, i) => (
            <button key={o.label} type="button" disabled={busy} onClick={() => chooseSituation(i)} className={optionBtn}>
              <span aria-hidden="true" className="text-2xl">{o.emoji}</span>
              <span className="text-sm">{o.label}</span>
            </button>
          ))}
        </div>
        {step === 'weight' && (
          <button type="button" disabled={busy} onClick={surprise} className={`${gradientBtn} mt-3`}>
            🎲 귀찮아, 알아서 골라줘
          </button>
        )}
        {step === 'weight' && (
          <p className="mt-6 text-center text-xs leading-relaxed text-slate-400 break-keep">
            직장인 인기 메뉴 참고: 잡코리아(2023), 헤럴드경제 독자 설문·엠브레인(2025), 배달의민족(2026 상반기)
          </p>
        )}
      </div>
    </div>
  );
}

/** The single ad of the game. TicketAnalytics records the click (ad_click) from rel="sponsored" and data-sub-id. */
function AdCard({ dish }: { dish: Dish }) {
  const ad = lunchAd(dish);
  return (
    <a
      href={ad.href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      data-sub-id={ad.subId}
      className="flex items-center gap-3 p-3 rounded-2xl bg-white text-slate-900 active:scale-[0.99] transition"
    >
      <span aria-hidden="true" className="relative grid place-items-center size-16 shrink-0 rounded-xl text-3xl" style={{ background: STYLES[dish.style].bg }}>
        {ad.icon ?? <Image src={`/images/lunch/s/${dish.id}.webp`} alt="" fill unoptimized className="object-contain p-1 mix-blend-multiply" />}
      </span>
      <span className="min-w-0 flex-1 break-keep">
        <span className="flex items-start justify-between gap-2 text-xs font-bold text-slate-600">
          {ad.hook}
          <span className="shrink-0 px-1.5 py-0.5 rounded bg-slate-200 text-[10px] text-slate-700">광고</span>
        </span>
        <span className="block mt-0.5 text-base font-black leading-snug">{ad.title}</span>
        <span className="block text-xs text-slate-600">{ad.sub}</span>
      </span>
      <span aria-hidden="true" className="text-slate-500">↗</span>
    </a>
  );
}

function PopularBadge() {
  return <span className="shrink-0 px-2 py-0.5 rounded-full bg-cyan-300/20 text-[11px] font-extrabold text-cyan-100">👍 직장인 인기</span>;
}

function Head({ step, left, title, onBack }: { step: number; left: number; title: string; onBack: () => void }) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-between mb-3">
        <button type="button" onClick={onBack} className="-ml-2 px-2 py-2 text-sm font-bold text-slate-300">← 이전</button>
        <span className="text-xs font-bold text-cyan-200">{step}/4 · {left}개 남음</span>
      </div>
      <h1 data-focus tabIndex={-1} className="text-2xl font-black tracking-tight outline-none break-keep">{title}</h1>
    </div>
  );
}

/** a1 b1 c1 a2 b2 c2 …, so every pyramid row mixes the styles. */
function interleave(lists: string[][]): string[] {
  return lists[0]?.flatMap((_, i) => lists.map((l) => l[i])) ?? [];
}

function hasBatchim(word: string): boolean {
  return (word.charCodeAt(word.length - 1) - 0xac00) % 28 > 0;
}
