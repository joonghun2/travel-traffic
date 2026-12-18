'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Lang } from '@/types';
import { GAME, SurvivalEvent } from '@/lib/seoulSurvival';
import { sfx } from '@/lib/survivalSfx';

/** What a minigame reports: the option the player ended on, or a timeout. */
export type MinigameResult = { option: number } | { timeout: true };

function useCountdown(seconds: number, running: boolean, onDone: () => void) {
  const [left, setLeft] = useState(seconds);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      done.current();
      return;
    }
    // Tick through the last three seconds.
    if (left <= 3 && Number.isInteger(left)) sfx.tick();
    const t = setTimeout(() => setLeft((s) => Math.max(0, +(s - 0.1).toFixed(1))), 100);
    return () => clearTimeout(t);
  }, [left, running]);
  return [left, setLeft] as const;
}

function Timer({ left, total, label }: { left: number; total: number; label: string }) {
  const pct = (left / total) * 100;
  return (
    <div>
      <div className="flex justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1">
        <span>⏱️ {label}</span>
        <span className="tabular-nums">{left.toFixed(1)}s</span>
      </div>
      <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
        <div
          className={`h-full transition-[width] duration-100 ${pct < 30 ? 'bg-rose-500' : 'bg-sky-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ---------- 1. Signal rescue (airport): fix "No Service" in the phone's settings before time runs out ----------
const ROW_ICON = [
  { icon: '📶', bg: 'bg-sky-500' },
  { icon: '📲', bg: 'bg-emerald-500' },
  { icon: '🌐', bg: 'bg-orange-400' },
];

function Bars({ n }: { n: number }) {
  return (
    <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
      {[1, 2, 3, 4].map((b) => (
        <span key={b} className={`w-[3px] rounded-sm transition-colors duration-300 ${b <= n ? 'bg-gray-900' : 'bg-gray-300'}`} style={{ height: `${b * 25}%` }} />
      ))}
    </span>
  );
}

export function SignalGame({ event, lang, onDone }: { event: SurvivalEvent; lang: Lang; onDone: (r: MinigameResult) => void }) {
  const ui = GAME.ui;
  const [picked, setPicked] = useState<number | null>(null);
  const [net, setNet] = useState<'none' | 'wifi' | '5g'>('none');
  const [banner, setBanner] = useState<string | null>(null);
  const [left] = useCountdown(10, picked === null, () => onDone({ timeout: true }));

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    sfx.tap();
    if (i === 0) {
      // Airport Wi-Fi connects… until you walk out of the terminal.
      setNet('wifi');
      sfx.connect();
      setTimeout(() => {
        setNet('none');
        setBanner(ui.wifiLost[lang]);
        sfx.drop();
      }, 1000);
    } else {
      setNet('5g');
      sfx.connect();
      if (i === 2) setTimeout(() => setBanner(ui.roamingBill[lang]), 700);
    }
    setTimeout(() => onDone({ option: i }), 2300);
  };

  const status = net === 'none' ? ui.noService[lang] : net === 'wifi' ? 'Wi‑Fi' : '5G';
  return (
    <div className="space-y-4">
      <Timer left={left} total={10} label={ui.timeLeft[lang]} />
      <div className="mx-auto w-full max-w-[280px] p-2.5 rounded-[2.6rem] bg-gray-900 shadow-2xl">
        <div className="relative rounded-[2.1rem] overflow-hidden bg-[#f2f2f7] text-gray-900 h-[330px]">
          {/* Status bar */}
          <div className="flex items-center justify-between px-5 pt-3 text-[12px] font-bold">
            {/* Time and network on the left, clear of the notch; bars and battery on the right. */}
            <span className="flex flex-col leading-tight">
              <span className="tabular-nums">21:30</span>
              <span className={`text-[10px] ${net === 'none' ? 'text-rose-600' : 'text-emerald-600'}`}>{status}</span>
            </span>
            <span className="absolute left-1/2 -translate-x-1/2 top-2 w-12 h-5 rounded-full bg-gray-900" aria-hidden="true" />
            <span className="flex items-center gap-1.5">
              <Bars n={net === '5g' ? 4 : 0} />
              <span className="w-6 h-3 rounded-[3px] border border-gray-900 p-[1px]" aria-hidden="true">
                <span className="block h-full w-[40%] bg-gray-900 rounded-[1px]" />
              </span>
            </span>
          </div>
          {/* Settings */}
          <p className="mt-5 px-5 text-2xl font-extrabold">{ui.settings[lang]}</p>
          <div className="mx-3 mt-3 rounded-2xl bg-white overflow-hidden divide-y divide-gray-100">
            {event.options.map((o, i) => {
              const on = picked === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => pick(i)}
                  className={`w-full flex items-center gap-3 px-3 py-3 text-left text-[14px] font-semibold active:bg-gray-100 cursor-pointer disabled:cursor-default ${on ? 'bg-sky-50' : ''}`}
                >
                  <span className={`w-7 h-7 shrink-0 rounded-lg ${ROW_ICON[i].bg} flex items-center justify-center text-sm`} aria-hidden="true">
                    {ROW_ICON[i].icon}
                  </span>
                  <span className="flex-1 leading-tight">{o.text[lang].replace(/^\S+\s/, '')}</span>
                  {i === 2 ? (
                    <span className={`w-10 h-6 rounded-full p-0.5 transition-colors ${on ? 'bg-emerald-500' : 'bg-gray-300'}`} aria-hidden="true">
                      <span className={`block w-5 h-5 rounded-full bg-white shadow motion-safe:transition-transform ${on ? 'translate-x-4' : ''}`} />
                    </span>
                  ) : (
                    <span className="text-gray-400" aria-hidden="true">{on ? '✓' : '›'}</span>
                  )}
                </button>
              );
            })}
          </div>
          {banner && (
            <div className="survive-pop absolute inset-x-3 top-9 px-3 py-2.5 rounded-2xl bg-white/95 shadow-lg text-[13px] font-bold">{banner}</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- 2. Exit hunt (Gyeongbokgung Station): tap the palace exit among yellow exit signs ----------
const DECOY_NUMBERS = [1, 2, 3, 4, 6, 7];

export function ExitGame({ lang, onDone }: { lang: Lang; onDone: (r: MinigameResult) => void }) {
  const ui = GAME.ui;
  const board = GAME.exitBoard;
  const [tapped, setTapped] = useState<number | null>(null);
  const signs = useMemo(() => {
    const nums = [...DECOY_NUMBERS].sort(() => Math.random() - 0.5).slice(0, board.decoys.length);
    const list = [
      { n: 5, label: '경복궁', sub: GAME.places.palace[lang], palace: true },
      ...board.decoys.map((d, i) => ({ n: nums[i], label: d.ko, sub: d[lang], palace: false })),
    ];
    return list.sort(() => Math.random() - 0.5);
  }, [board.decoys, lang]);
  const [left] = useCountdown(6, tapped === null, () => onDone({ timeout: true }));

  const tap = (i: number) => {
    if (tapped !== null) return;
    setTapped(i);
    sfx.tap();
    setTimeout(() => onDone({ option: signs[i].palace ? 0 : 1 }), 700);
  };

  return (
    <div className="space-y-4">
      <Timer left={left} total={6} label={ui.timeLeft[lang]} />
      <p className="text-center text-lg font-extrabold">{board.find[lang]}</p>
      <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-gray-800">
        {signs.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tap(i)}
            disabled={tapped !== null}
            className={`flex items-center gap-2 p-2 rounded-lg bg-amber-300 text-gray-900 text-left transition cursor-pointer disabled:cursor-default ${
              tapped === i ? (s.palace ? 'ring-4 ring-emerald-400' : 'ring-4 ring-rose-500') : tapped === null ? 'hover:bg-amber-200' : 'opacity-60'
            }`}
          >
            <span className="w-8 h-8 shrink-0 rounded-full bg-gray-900 text-amber-300 font-black flex items-center justify-center">{s.n}</span>
            <span className="leading-tight">
              <span className="block text-sm font-extrabold">{s.label}</span>
              {/* Real signs carry English; other languages only see it when it's not Korean already. */}
              {lang !== 'ko' && <span className="block text-[10px] font-bold opacity-70">{s.sub}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- 3. Kiosk order (market): a realistic snack-bar kiosk that starts in Korean, with a language bar ----------
type KioskStep = 'where' | 'menu' | 'pay' | 'card' | 'done';
type KioskKey = keyof typeof GAME.kiosk;
type Tab = 'tabSnack' | 'tabDrink';
const MENU: Record<Tab, { key: KioskKey; emoji: string; price: number; bg: string }[]> = {
  tabSnack: [
    { key: 'hotteok', emoji: '🥞', price: 2000, bg: 'from-amber-100 to-orange-100' },
    { key: 'tteokbokki', emoji: '🌶️', price: 4500, bg: 'from-rose-100 to-red-100' },
    { key: 'gimbap', emoji: '🍙', price: 3500, bg: 'from-lime-100 to-emerald-100' },
    { key: 'eomuk', emoji: '🍢', price: 1500, bg: 'from-yellow-100 to-amber-100' },
    { key: 'mandu', emoji: '🥟', price: 5000, bg: 'from-stone-100 to-orange-50' },
  ],
  tabDrink: [
    { key: 'sikhye', emoji: '🥛', price: 2500, bg: 'from-amber-50 to-yellow-100' },
    { key: 'americano', emoji: '☕', price: 3000, bg: 'from-stone-200 to-amber-100' },
    { key: 'cola', emoji: '🥤', price: 2000, bg: 'from-red-100 to-rose-100' },
  ],
};
const WANT: KioskKey[] = ['hotteok', 'sikhye'];
const KIOSK_LANGS: { code: Lang; label: string }[] = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh-cn', label: '中文' },
];
const KIOSK_SECONDS = 25;
const won = (n: number) => `₩${n.toLocaleString('en-US')}`;

export function KioskGame({ lang, onDone }: { lang: Lang; onDone: (r: MinigameResult) => void }) {
  const ui = GAME.ui;
  const k = GAME.kiosk;
  const [klang, setKlang] = useState<Lang>('ko');
  const [step, setStep] = useState<KioskStep>('where');
  const [tab, setTab] = useState<Tab>('tabSnack');
  const [cart, setCart] = useState<KioskKey[]>([]);
  const [flash, setFlash] = useState(false);
  const [finished, setFinished] = useState(false);
  const [order] = useState(() => 100 + Math.floor(Math.random() * 900));
  const [left, setLeft] = useCountdown(KIOSK_SECONDS, !finished, () => onDone({ timeout: true }));

  // The kiosk's 中文 follows the player's Chinese; everything on the screen is in the kiosk's language.
  const t = (key: KioskKey) => k[key][klang === 'zh-cn' && lang === 'zh-tw' ? 'zh-tw' : klang];
  const total = cart.reduce((sum, key) => sum + (Object.values(MENU).flat().find((m) => m.key === key)?.price ?? 0), 0);

  const wrong = () => {
    sfx.bad();
    setLeft((s) => Math.max(0, s - 3));
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
  };
  const press = (fn: () => void) => () => {
    sfx.tap();
    fn();
  };
  const addItem = (key: KioskKey) => {
    if (!WANT.includes(key) || cart.includes(key)) return wrong();
    sfx.tap();
    setCart((c) => [...c, key]);
  };
  const insertCard = () => {
    sfx.card();
    setFinished(true);
    setTimeout(() => {
      sfx.paid();
      setStep('done');
    }, 700);
    setTimeout(() => onDone({ option: 0 }), 2200);
  };

  const big = 'rounded-2xl bg-white shadow-sm border border-gray-200 motion-safe:active:scale-[0.97] transition cursor-pointer';
  return (
    <div className="space-y-3">
      <Timer left={left} total={KIOSK_SECONDS} label={ui.timeLeft[lang]} />
      <p className="text-xs font-bold text-gray-600 dark:text-gray-300 text-center">{k.goal[lang]}</p>

      {/* Kiosk body */}
      <div className={`mx-auto w-full max-w-[320px] p-2.5 rounded-[1.6rem] bg-gradient-to-b from-gray-700 to-gray-900 shadow-2xl ${flash ? 'survive-shake' : ''}`}>
        <div className="h-1.5 w-10 mx-auto mb-2 rounded-full bg-gray-600" aria-hidden="true" />
        <div className={`relative rounded-xl overflow-hidden bg-[#f6f7fb] text-gray-900 h-[clamp(280px,37svh,340px)] flex flex-col ring-4 ${flash ? 'ring-rose-500' : 'ring-transparent'} transition`}>
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 bg-[#ff6b35] text-white">
            <span className="text-sm font-black">🍢 {t('welcome')}</span>
            {step === 'menu' && (
              <button type="button" onClick={press(() => setStep('where'))} className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 cursor-pointer">
                ‹ {t('back')}
              </button>
            )}
          </div>

          {step === 'where' && (
            <div className="flex-1 flex flex-col">
              {/* Language bar, like real kiosks (at the top so it is visible on phones) */}
              <div className="grid grid-cols-4 gap-1 p-2 bg-white border-b border-gray-200">
                {KIOSK_LANGS.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={press(() => setKlang(l.code))}
                    className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${klang === l.code ? 'bg-[#ff6b35] text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {l.code === 'ko' ? '🌐 ' : ''}
                    {l.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-center text-[15px] font-extrabold">{t('chooseWhere')}</p>
              <div className="flex-1 grid grid-cols-2 gap-3 p-4">
                <button type="button" className={`${big} flex flex-col items-center justify-center gap-2`} onClick={press(() => setStep('menu'))}>
                  <span className="text-4xl" aria-hidden="true">🍽️</span>
                  <span className="text-lg font-black">{t('eatIn')}</span>
                </button>
                <button type="button" className={`${big} flex flex-col items-center justify-center gap-2`} onClick={wrong}>
                  <span className="text-4xl" aria-hidden="true">🛍️</span>
                  <span className="text-lg font-black">{t('takeOut')}</span>
                </button>
              </div>
            </div>
          )}

          {step === 'menu' && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex gap-1 px-2 pt-2 bg-white border-b border-gray-200">
                {(Object.keys(MENU) as Tab[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={press(() => setTab(key))}
                    className={`px-4 py-2 text-[13px] font-extrabold border-b-4 cursor-pointer ${tab === key ? 'border-[#ff6b35] text-[#ff6b35]' : 'border-transparent text-gray-500'}`}
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-3 gap-2 p-2 content-start overflow-y-auto">
                {MENU[tab].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => addItem(m.key)}
                    className={`${big} p-1.5 text-center ${cart.includes(m.key) ? 'ring-2 ring-[#ff6b35]' : ''}`}
                  >
                    <span className={`h-10 rounded-xl bg-gradient-to-br ${m.bg} text-3xl flex items-center justify-center`} aria-hidden="true">
                      {m.emoji}
                    </span>
                    <span className="block mt-1 text-[11px] font-extrabold leading-tight">{t(m.key)}</span>
                    <span className="block text-[10px] font-bold text-[#ff6b35]">{won(m.price)}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 p-2 bg-white border-t border-gray-200">
                <span className="flex-1 text-[12px] font-bold">
                  🛒 {cart.length} · {t('total')} <span className="text-[#ff6b35]">{won(total)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => (cart.length === WANT.length ? press(() => setStep('pay'))() : wrong())}
                  className="px-4 py-2.5 rounded-xl bg-[#ff6b35] text-white text-sm font-black cursor-pointer"
                >
                  {t('pay')}
                </button>
              </div>
            </div>
          )}

          {step === 'pay' && (
            <div className="flex-1 flex flex-col">
              <p className="mt-4 text-center text-[13px] font-bold text-gray-500">
                {t('total')} <span className="text-xl font-black text-gray-900">{won(total)}</span>
              </p>
              <div className="flex-1 grid grid-rows-3 gap-2 p-4">
                <button type="button" className={`${big} flex items-center gap-3 px-4`} onClick={press(() => setStep('card'))}>
                  <span className="text-3xl" aria-hidden="true">💳</span>
                  <span className="text-base font-black">{t('card')}</span>
                </button>
                <button type="button" className={`${big} flex items-center gap-3 px-4`} onClick={wrong}>
                  <span className="text-3xl" aria-hidden="true">📱</span>
                  <span className="text-base font-black">{t('simplePay')}</span>
                </button>
                <button type="button" className={`${big} flex items-center gap-3 px-4`} onClick={wrong}>
                  <span className="text-3xl" aria-hidden="true">💵</span>
                  <span className="text-base font-black">{t('cash')}</span>
                </button>
              </div>
            </div>
          )}

          {(step === 'card' || step === 'done') && (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4 text-center">
              {step === 'card' ? (
                <>
                  <p className="text-[15px] font-extrabold">{t('insertCard')}</p>
                  <button type="button" onClick={finished ? undefined : insertCard} className="relative w-40 h-28 cursor-pointer" aria-label={t('insertCard')}>
                    <span className="absolute inset-x-6 top-0 h-3 rounded-full bg-gray-800" aria-hidden="true" />
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 w-24 h-16 rounded-lg bg-gradient-to-br from-sky-400 to-violet-500 shadow-lg motion-safe:transition-all duration-500 ${finished ? 'top-[-40px] opacity-0' : 'top-8 motion-safe:animate-bounce'}`}
                      aria-hidden="true"
                    />
                  </button>
                  <p className="text-[12px] font-bold text-[#ff6b35]">{t('tapSlot')}</p>
                </>
              ) : (
                <div className="survive-pop">
                  <p className="text-4xl" aria-hidden="true">✅</p>
                  <p className="mt-2 text-[15px] font-extrabold">{t('paid')}</p>
                  <div className="mt-3 mx-auto w-36 py-3 rounded-lg bg-white border border-dashed border-gray-300 shadow">
                    <p className="text-[11px] font-bold text-gray-500">{t('orderNo')}</p>
                    <p className="text-3xl font-black tabular-nums">{order}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {/* Card slot and receipt slot under the screen */}
        <div className="mt-3 flex justify-center gap-6" aria-hidden="true">
          <span className="w-14 h-1.5 rounded-full bg-black/60" />
          <span className="w-20 h-1.5 rounded-full bg-black/60" />
        </div>
      </div>
    </div>
  );
}
