'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Lang } from '@/types';
import { useTranslation } from '@/lib/i18n/context';
import { SITE_URL } from '@/lib/i18n/routing';
import {
  Ending,
  GAME,
  ITEM_ORDER,
  ItemId,
  PLACE_XY,
  PlaceId,
  START_BATTERY,
  START_WALLET,
  SURVIVAL_PATH,
  SurvivalEvent,
  endingById,
  endingFor,
  fill,
  itemLink,
} from '@/lib/seoulSurvival';
import ShareButton from '@/components/ShareButton';
import { ExitGame, KioskGame, MinigameResult, SignalGame } from './Minigames';
import Map3D, { mapLight } from './Map3D';
import { TrackId, bgm, isMuted, setMuted, sfx } from '@/lib/survivalSfx';

type Phase = 'intro' | 'map' | 'event' | 'outcome' | 'end';
interface Outcome {
  ok: boolean;
  text: string;
  battery: number;
  wallet: number;
  taxi: boolean;
  previousWallet: number;
}

const EVENTS = GAME.events;
/** Background tune per place: calm at night, bright by day, bouncy in Hongdae. */
const TRACK: Record<PlaceId, TrackId> = { airport: 'night', hotel: 'night', palace: 'day', market: 'day', subway: 'day', hongdae: 'hongdae' };
const won = (n: number) => `₩${n.toLocaleString('en-US')}`;

const choiceBtn =
  'w-full p-4 rounded-2xl bg-white dark:bg-[#16171d] border-2 border-gray-100 dark:border-gray-800 hover:border-sky-400 text-left text-[15px] font-bold transition-colors cursor-pointer';
const primaryBtn =
  'w-full min-h-14 px-3 py-2 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-lg font-extrabold shadow-lg shadow-sky-500/20 motion-safe:active:scale-[0.98] transition cursor-pointer';

function Balance({ from, to }: { from: number; to: number }) {
  const [value, setValue] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? to : from);
  useEffect(() => {
    if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / 350));
      setValue(Math.round(to + (from - to) * (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to]);
  return <span aria-label={won(to)}>{won(value)}</span>;
}

function Gauges({ battery, wallet, lang, delta }: { battery: number; wallet: number; lang: Lang; delta: Outcome | null }) {
  const ui = GAME.ui;
  return (
    <div className="grid grid-cols-2 gap-2">
      <div data-changed={!!delta?.battery} className="data-[changed=true]:ring-2 data-[changed=true]:ring-amber-400 relative p-2.5 rounded-xl bg-white dark:bg-[#16171d] border border-gray-100 dark:border-gray-800">
        <div className="flex justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400">
          <span>🔋 {ui.battery[lang]}</span>
          <span className="tabular-nums">{battery}%</span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
          <div
            className={`h-full motion-safe:transition-[width] duration-[350ms] ${battery > 50 ? 'bg-emerald-500' : battery > 20 ? 'bg-amber-400' : 'bg-rose-500'}`}
            style={{ width: `${battery}%` }}
          />
        </div>
      </div>
      <div data-changed={!!delta?.wallet} className="data-[changed=true]:ring-2 data-[changed=true]:ring-amber-400 relative p-2.5 rounded-xl bg-white dark:bg-[#16171d] border border-gray-100 dark:border-gray-800">
        <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400">💰 {ui.wallet[lang]}</div>
        <div className="mt-0.5 text-sm font-extrabold tabular-nums">{delta ? <Balance from={delta.previousWallet} to={wallet} /> : won(wallet)}</div>
      </div>
    </div>
  );
}

/** A burst of confetti for a right answer. */
function Confetti() {
  const colors = ['#f43f5e', '#f59e0b', '#22c55e', '#0ea5e9', '#8b5cf6', '#ec4899'];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-0 flex justify-center" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          className="survive-confetti motion-reduce:hidden absolute w-2 h-3 rounded-sm"
          style={{
            background: colors[i % colors.length],
            left: `${10 + ((i * 37) % 80)}%`,
            animationDelay: `${(i % 6) * 40}ms`,
            ['--dx' as string]: `${((i * 53) % 120) - 60}px`,
            ['--rot' as string]: `${(i * 97) % 720}deg`,
          }}
        />
      ))}
    </div>
  );
}

/** The illustrated scene for a place (Gemini art in public/images/seoul-survival). */
function SceneArt({ event, result }: { event: SurvivalEvent; result: Outcome | null }) {
  const image = result?.taxi ? 'taxi' : event.place;
  const crop = event.id === 'tmoney' ? 'scale-125 origin-right' : 'scale-100';
  return (
    <div className="relative w-full aspect-[2/1] rounded-t-3xl overflow-hidden bg-sky-100 dark:bg-gray-900">
      <Image src={`/images/seoul-survival/${image}.jpg`} alt="" fill sizes="(max-width: 512px) 100vw, 512px"
        className={`object-cover motion-safe:transition-transform duration-[180ms] ${result ? 'scale-110 origin-left' : crop}`} priority />
      {result?.ok && <Confetti />}
    </div>
  );
}

const GRADE: Record<string, { letter: string; ring: string }> = {
  local: { letter: 'S', ring: 'from-amber-300 via-pink-400 to-violet-500' },
  pro: { letter: 'A', ring: 'from-sky-400 via-violet-400 to-pink-400' },
  tourist: { letter: 'B', ring: 'from-emerald-300 via-sky-400 to-emerald-300' },
  lost: { letter: 'C', ring: 'from-orange-300 via-amber-300 to-orange-300' },
  airport: { letter: 'D', ring: 'from-gray-300 via-gray-400 to-gray-300' },
};

/** A little Seoul map: stops along the day's route, the traveller walks to the current one. */
function SurvivalMap({ current, visited, lang }: { current: PlaceId; visited: PlaceId[]; lang: Lang }) {
  // Start the traveller at the last stop, then walk to the current one.
  const [at, setAt] = useState<PlaceId>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? current : visited[visited.length - 1] ?? current
  );
  useEffect(() => {
    const t = setTimeout(() => setAt(current), 150);
    return () => clearTimeout(t);
  }, [current]);
  const [x, y] = PLACE_XY[at];
  const route = [...visited, current];
  const light = mapLight(current);
  const night = light === 'night';
  return (
    <div className="relative rounded-3xl overflow-hidden border border-sky-100 dark:border-gray-800">
      <svg viewBox="0 0 360 260" className="block w-full h-auto" role="img" aria-label="Seoul map">
        <rect width="360" height="260" fill={night ? '#192858' : light === 'morning' ? '#cce0eb' : '#bae6fd'} />
        {/* Mainland Seoul and Yeongjong island (the airport) */}
        <path d="M95 20 C170 0 300 10 350 40 L360 260 L110 260 C90 200 80 120 95 20 Z" fill={night ? '#355479' : '#ecfccb'} />
        <path d="M18 122 C40 100 86 106 92 132 C98 162 74 186 44 182 C16 178 4 144 18 122 Z" fill={night ? '#355479' : '#ecfccb'} />
        {/* Han river */}
        <path d="M95 205 C150 180 200 215 250 195 C290 180 320 190 360 175" className="stroke-sky-400 dark:stroke-sky-700" strokeWidth="14" fill="none" strokeLinecap="round" />
        {/* Namsan and Bukhansan */}
        <ellipse cx="214" cy="170" rx="18" ry="11" className="fill-emerald-300 dark:fill-emerald-900" />
        <path d="M170 40 L195 12 L220 40 Z" className="fill-emerald-300 dark:fill-emerald-900" />
        {/* Bridge from the airport */}
        <path d="M90 146 L104 146" className="stroke-gray-400" strokeWidth="4" />
        {/* Route so far */}
        <polyline
          points={route.map((p) => PLACE_XY[p].join(',')).join(' ')}
          fill="none"
          className="stroke-violet-500"
          strokeWidth="3"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
        {(Object.keys(PLACE_XY) as PlaceId[]).map((p) => {
          const [px, py] = PLACE_XY[p];
          const active = p === current;
          return (
            <g key={p}>
              <circle cx={px} cy={py} r={active ? 9 : 6} className={active ? 'fill-rose-500' : visited.includes(p) ? 'fill-violet-500' : 'fill-white dark:fill-gray-600'} stroke="white" strokeWidth="2" />
              <text x={px} y={py + (p === 'palace' ? -40 : p === 'market' ? -39 : p === 'subway' ? 36 : 22)}
                stroke={night ? '#253c65' : '#f0fcd6'} strokeWidth="3" paintOrder="stroke" textAnchor="middle" fill={night ? '#fff' : '#172554'} fontSize="11" fontWeight="800">
                {GAME.places[p][lang]}
              </text>
            </g>
          );
        })}
      </svg>
      <span
        className="absolute text-3xl motion-safe:transition-all duration-700 ease-in-out -translate-x-1/2 -translate-y-full drop-shadow"
        style={{ left: `${(x / 360) * 100}%`, top: `${(y / 260) * 100}%` }}
        aria-hidden="true"
      >
        🧳
      </span>
    </div>
  );
}

function ChoiceEvent({ event, lang, onPick }: { event: SurvivalEvent; lang: Lang; onPick: (i: number) => void }) {
  return (
    <div className="space-y-2">
      {event.options.map((o, i) => (
        <button key={i} type="button" onClick={() => onPick(i)} className={`${choiceBtn} flex items-center gap-3 shadow-[0_3px_0_#94a3b844] motion-safe:active:translate-y-0.5 active:shadow-none`}>
          <span className="w-8 h-8 shrink-0 rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 text-white text-sm font-black flex items-center justify-center">
            {'ABC'[i]}
          </span>
          <span>{o.text[lang]}</span>
        </button>
      ))}
    </div>
  );
}

function Shop({ missing, lang }: { missing: Set<ItemId>; lang: Lang }) {
  const ui = GAME.ui;
  const rows = ITEM_ORDER.map((id) => ({ id, href: itemLink(id, lang), miss: missing.has(id) }))
    .filter((r): r is { id: ItemId; href: string; miss: boolean } => r.href !== null)
    .sort((a, b) => Number(b.miss) - Number(a.miss));
  return (
    <div className="p-5 rounded-3xl bg-white dark:bg-[#16171d] border border-gray-100 dark:border-gray-800">
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-extrabold">{ui.shopTitle[lang]}</p>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">{ui.ad[lang]}</span>
      </div>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{ui.shopSub[lang]}</p>
      <div className="mt-3 space-y-2">
        {rows.map(({ id, href, miss }) => {
          const item = GAME.items[id];
          return (
            <a
              key={id}
              href={href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              data-sub-id={`survive-${id}`}
              className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-colors ${
                miss ? 'border-dashed border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30' : 'border-gray-100 dark:border-gray-800'
              } hover:border-sky-400`}
            >
              <span className="w-11 h-11 shrink-0 rounded-xl bg-sky-50 dark:bg-sky-950 flex items-center justify-center text-2xl" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-extrabold">{item.name[lang]}</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">{item.sub[lang]}</span>
              </span>
              <span className={`text-[10px] font-black px-2 py-1 rounded-full ${miss ? 'bg-rose-500 text-white' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200'}`}>
                {miss ? ui.missing[lang] : ui.equipped[lang]}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export default function SeoulSurvival() {
  const { lang, localePath } = useTranslation();
  const ui = GAME.ui;
  const [phase, setPhase] = useState<Phase>('intro');
  const [idx, setIdx] = useState(0);
  const [battery, setBattery] = useState(START_BATTERY);
  const [wallet, setWallet] = useState(START_WALLET);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [visited, setVisited] = useState<PlaceId[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [friend, setFriend] = useState<Ending | null>(null);
  const [muted, setMutedState] = useState(false);

  const event = EVENTS[idx];

  useEffect(() => {
    setFriend(endingById(new URLSearchParams(window.location.search).get('r')) ?? null);
    setMutedState(isMuted());
  }, []);

  const toggleSound = () => {
    setMuted(!muted);
    setMutedState(!muted);
    if (muted) sfx.tap();
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase, idx]);

  useEffect(() => {
    if (phase === 'intro') return;
    if (phase === 'end') bgm.stop();
    else bgm.play(TRACK[EVENTS[idx].place]);
  }, [phase, idx]);

  useEffect(() => () => bgm.stop(), []);

  const start = () => {
    setIdx(0);
    setBattery(START_BATTERY);
    setWallet(START_WALLET);
    setCorrect(0);
    setWrongIds([]);
    setVisited([]);
    setOutcome(null);
    // The intro already shows the airport on the map, so the first event starts right away.
    setPhase('event');
    window.gtag?.('event', 'survival_start');
  };

  const apply = (ok: boolean, text: string, db: number, dw: number, taxi = false) => {
    setBattery((b) => Math.max(0, Math.min(100, b + db)));
    setWallet((w) => Math.max(0, w + dw));
    if (ok) setCorrect((c) => c + 1);
    else setWrongIds((ids) => [...ids, event.id]);
    if (ok) sfx.good();
    else sfx.bad();
    setOutcome({ ok, text, battery: db, wallet: dw, taxi, previousWallet: wallet });
    setPhase('outcome');
  };

  const pickOption = (i: number) => {
    const o = event.options[i];
    apply(o.ok, o.result[lang], o.battery, o.wallet, event.id === 'transfer' && i === 0);
  };

  const minigameDone = (r: MinigameResult) => {
    if ('timeout' in r) {
      const t = event.timeout!;
      apply(false, `${ui.timeUp[lang]} ${t.result[lang]}`, t.battery, t.wallet);
    } else pickOption(r.option);
  };

  const next = () => {
    const n = idx + 1;
    if (n >= EVENTS.length) {
      setPhase('end');
      return;
    }
    setIdx(n);
    // A new place means walking there on the map first; the same place goes straight to the next event.
    if (EVENTS[n].place !== event.place) {
      setVisited((v) => [...v, event.place]);
      setPhase('map');
    } else setPhase('event');
  };

  const pct = Math.round((correct / EVENTS.length) * 100);
  const ending = endingFor(pct);

  useEffect(() => {
    if (phase === 'end') {
      window.gtag?.('event', 'survival_complete', { ending: ending.id, score: pct });
      sfx.fanfare(pct >= 70);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // ---------- Intro ----------
  if (phase === 'intro') {
    return (
      <div className="space-y-5">
        <Map3D current="airport" visited={[]} lang={lang} fallback={<SurvivalMap current="airport" visited={[]} lang={lang} />} />
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300 text-xs font-bold mb-3">
            🎮 24h · 🔋 · 💰
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">{ui.title[lang]}</h1>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{ui.sub[lang]}</p>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{ui.rules[lang]}</p>
        </div>
        {friend && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-500/15 to-violet-500/15 border border-sky-500/30 text-center">
            <p className="font-bold">
              {friend.emoji} {fill(ui.friend[lang], { title: friend.title[lang] })}
            </p>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{ui.friendSub[lang]}</p>
          </div>
        )}
        <button type="button" onClick={start} className={primaryBtn}>
          {ui.start[lang]}
        </button>
      </div>
    );
  }

  // ---------- Ending ----------
  if (phase === 'end') {
    const missing = new Set(EVENTS.filter((e) => e.item && wrongIds.includes(e.id)).map((e) => e.item!));
    const shareText = fill(ui.shareText[lang], { pct, title: ending.title[lang] });
    return (
      <div className="space-y-5">
        <div className={`p-[3px] rounded-[2rem] bg-gradient-to-r ${GRADE[ending.id].ring}`}>
          <div className="relative p-6 rounded-[1.85rem] bg-white dark:bg-[#16171d] text-center overflow-hidden">
            <div className="flex justify-center items-center gap-4 mb-4">
              <span className="survive-stamp grid place-items-center size-20 rounded-full border-[5px] border-double border-current text-indigo-700 dark:text-indigo-300 text-5xl font-black">
                {GRADE[ending.id].letter}
              </span>
              <div className="font-extrabold text-sky-700 dark:text-sky-300">
                <div aria-hidden="true" className="text-3xl mb-1">{ending.emoji}</div>
                {ui.survived[lang]} {pct}%
              </div>
            </div>
            <h1 className="text-2xl font-extrabold">{ending.title[lang]}</h1>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{ending.desc[lang]}</p>
            <div className="mt-4 h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
              <div className={`h-full rounded-full bg-gradient-to-r ${GRADE[ending.id].ring}`} style={{ width: `${pct}%` }} />
            </div>
            {(battery === 0 || wallet < 20000) && (
              <p className="mt-3 text-xs font-bold text-rose-600 dark:text-rose-300">{battery === 0 ? ui.exhausted[lang] : ui.broke[lang]}</p>
            )}
          </div>
        </div>

        <ShareButton
          path={`${SURVIVAL_PATH}?r=${ending.id}`}
          title={ui.title[lang]}
          text={shareText}
          imageUrl={`${SITE_URL}${localePath(SURVIVAL_PATH)}/og`}
          storyImage={{ src: localePath(`${SURVIVAL_PATH}/story/${ending.id}.png`), fileName: `seoul-survival-${ending.id}.png` }}
          className="w-full h-12 !bg-white !text-gray-900 !border-0 text-base shadow"
        />

        <Shop missing={missing} lang={lang} />

        <div className="p-5 rounded-3xl bg-white dark:bg-[#16171d] border border-gray-100 dark:border-gray-800">
          <p className="text-base font-extrabold mb-3">📝 {ui.review[lang]}</p>
          {wrongIds.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-300">{ui.allGood[lang]}</p>
          ) : (
            <ul className="space-y-3">
              {EVENTS.filter((e) => wrongIds.includes(e.id)).map((e) => (
                <li key={e.id} className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                  <span className="font-bold">{e.time} · {GAME.places[e.place][lang]}</span>
                  <br />
                  {e.fact[lang]}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={start} className="h-12 rounded-2xl bg-white dark:bg-[#16171d] border border-gray-200 dark:border-gray-700 font-bold text-sm cursor-pointer">
            ↻ {ui.restart[lang]}
          </button>
          <Link
            href={localePath('/play/trip-plan?c=seoul')}
            className="h-12 rounded-2xl bg-white dark:bg-[#16171d] border border-gray-200 dark:border-gray-700 font-bold text-sm flex items-center justify-center"
          >
            🗺️ {ui.planTrip[lang]}
          </Link>
        </div>
        <Link href={localePath('/play')} className="block text-center text-sm font-bold text-gray-500 dark:text-gray-400">
          🎮 {ui.otherTests[lang]}
        </Link>
      </div>
    );
  }

  // ---------- Map / event / outcome ----------
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm font-extrabold">
        <span>🕐 {event.time}</span>
        <span className="flex items-center gap-3">
          <span className="text-gray-500 dark:text-gray-400 tabular-nums">
            {idx + 1} / {EVENTS.length}
          </span>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={ui.sound[lang]}
            aria-pressed={!muted}
            className="w-8 h-8 rounded-full bg-white dark:bg-[#16171d] border border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer"
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </span>
      </div>
      <Gauges battery={battery} wallet={wallet} lang={lang} delta={phase === 'outcome' ? outcome : null} />

      {phase === 'map' && (
        <>
          <Map3D current={event.place} visited={visited} lang={lang} fallback={<SurvivalMap current={event.place} visited={visited} lang={lang} />} />
          <button
            type="button"
            onClick={() => {
              sfx.whoosh();
              setPhase('event');
            }}
            className={primaryBtn}
          >
            {fill(ui.go[lang], { place: GAME.places[event.place][lang] })}
          </button>
        </>
      )}

      {(phase === 'outcome' || (phase === 'event' && event.kind === 'choice')) && (
        <div className="[&+div]:!mt-0">
          <SceneArt event={event} result={phase === 'outcome' ? outcome : null} />
        </div>
      )}
      {phase === 'event' && (
        <div className={event.kind === 'choice' ? 'space-y-4' : 'space-y-2'}>
          <div className={`${event.kind === 'choice' ? 'p-4 rounded-b-2xl' : 'p-2.5 rounded-2xl'} bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900`}>
            <p className="text-xs font-bold text-sky-700 dark:text-sky-300">📍 {GAME.places[event.place][lang]}</p>
            <p className={`mt-1 ${event.kind === 'choice' ? 'text-lg' : 'text-base'} font-extrabold leading-snug`}>{event.prompt[lang]}</p>
          </div>
          {event.kind === 'choice' && <ChoiceEvent event={event} lang={lang} onPick={pickOption} />}
          {event.kind === 'signal' && <SignalGame key={event.id} event={event} lang={lang} onDone={minigameDone} />}
          {event.kind === 'exit' && <ExitGame key={event.id} lang={lang} onDone={minigameDone} />}
          {event.kind === 'kiosk' && (
            <KioskGame key={event.id} lang={lang} onDone={minigameDone} />
          )}
        </div>
      )}

      {phase === 'outcome' && outcome && (
        <div className="relative space-y-4">
          <div className={`survive-reveal p-4 rounded-b-3xl border border-t-0 ${outcome.ok ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800' : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800'}`}>
            <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
              <p className="mr-auto text-2xl">{outcome.ok ? `🎉 ${ui.good[lang]}` : `💥 ${ui.bad[lang]}`}</p>
              {outcome.battery !== 0 && (
                <span className={`px-2 py-1 rounded-full ${outcome.battery > 0 ? 'bg-emerald-200 text-emerald-800' : 'bg-rose-200 text-rose-800'}`}>
                  🔋 {outcome.battery > 0 ? '+' : ''}
                  {outcome.battery}
                </span>
              )}
              {outcome.wallet !== 0 && (
                <span className="px-2 py-1 rounded-full bg-amber-200 text-amber-900">💰 -{won(-outcome.wallet)}</span>
              )}
            </div>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed">{outcome.text}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#16171d] border border-gray-100 dark:border-gray-800">
            <p className="text-xs font-black text-sky-700 dark:text-sky-300">💡 {ui.fact[lang]}</p>
            <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{event.fact[lang]}</p>
          </div>
          <button type="button" onClick={next} className={primaryBtn}>
            {ui.next[lang]}
          </button>
        </div>
      )}
    </div>
  );
}
