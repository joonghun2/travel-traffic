'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import type { Dish } from '@/data/lunch';

/** Brain core: two counter-turning rings around a glowing centre. */
export function Core({ children, size = 76 }: { children: React.ReactNode; size?: number }) {
  return (
    <span className="relative grid place-items-center shrink-0" style={{ width: size, height: size }}>
      <span aria-hidden="true" className="lunch-glow absolute -inset-5 rounded-full" />
      <svg aria-hidden="true" viewBox="0 0 100 100" className="lunch-spin absolute -inset-2.5 text-cyan-300" fill="none" stroke="currentColor">
        <circle cx="50" cy="50" r="48" strokeWidth="1" strokeDasharray="2 5" opacity=".7" />
        <path d="M50 2a48 48 0 0 1 48 48M50 98A48 48 0 0 1 2 50" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="lunch-spin-back absolute -inset-0.5 text-amber-300" fill="none" stroke="currentColor">
        <path d="M50 3a47 47 0 0 1 40 23M10 74A47 47 0 0 1 3 50" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="relative grid place-items-center size-[80%] rounded-full overflow-hidden bg-[radial-gradient(circle_at_35%_30%,#67e8f9,#0e7490_45%,#0b1535_85%)] text-3xl font-black text-white">
        {children}
      </span>
    </span>
  );
}

/** Dishes circle the core on two crossed orbits, then fall into it and the winner comes out. */
export default function Analysis({ dish, crowd, lines, ms, onDone }: { dish: Dish; crowd: Dish[]; lines: string[]; ms: number; onDone: () => void }) {
  const tiles = useRef<(HTMLSpanElement | null)[]>([]);
  const winner = useRef<HTMLSpanElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const log = useRef<HTMLUListElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      const pull = Math.max(0, (p - 0.7) / 0.2); // 0 while circling, 1 once swallowed
      const reach = Math.max(0, 1 - pull * pull);
      tiles.current.forEach((el, i) => {
        if (!el) return;
        const lane = i % 2 ? 1 : -1;
        const a = lane * ((now - t0) / 620 + pull * 2) + (i / tiles.current.length) * Math.PI * 2;
        const x = Math.cos(a) * 138 * reach;
        const y = Math.sin(a) * 46 * reach;
        const tilt = lane * 0.42;
        const depth = (Math.sin(a) + 1) / 2;
        el.style.transform = `translate(${x * Math.cos(tilt) - y * Math.sin(tilt)}px, ${x * Math.sin(tilt) + y * Math.cos(tilt)}px) scale(${(0.6 + depth * 0.5) * (0.35 + reach * 0.65)})`;
        el.style.zIndex = depth > 0.5 ? '20' : '0';
        el.style.opacity = String((0.45 + depth * 0.55) * Math.min(1, reach * 3));
      });
      if (winner.current) {
        const show = Math.max(0, Math.min(1, (p - 0.86) / 0.1));
        winner.current.style.opacity = String(show);
        winner.current.style.transform = `scale(${0.4 + show * 0.6})`;
      }
      const pct = Math.round(p * 100);
      if (number.current) number.current.textContent = String(pct);
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      const on = Math.ceil(p * lines.length);
      [...(log.current?.children ?? [])].forEach((li, i) => li.setAttribute('data-on', String(i < on)));
      if (p < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // A timer ends it, so it also finishes when the tab stops drawing frames.
    const end = window.setTimeout(() => done.current(), ms + 260);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(end);
    };
  }, [ms, lines.length]);

  return (
    <div role="status" aria-label="점심 메뉴를 고르는 중" className="flex flex-col">
      <div className="relative grid place-items-center h-72 overflow-hidden">
        {crowd.map((d, i) => (
          <span key={d.id} ref={(el) => { tiles.current[i] = el; }} className="absolute size-12 rounded-xl overflow-hidden bg-white shadow-[0_0_18px_rgba(34,211,238,.45)] opacity-0">
            <Image src={`/images/lunch/s/${d.id}.webp`} alt="" fill unoptimized className="object-contain p-0.5" />
          </span>
        ))}
        <span className="relative z-10">
          <Core size={104}>
            <span ref={winner} className="absolute inset-0 rounded-full bg-white opacity-0">
              <Image src={`/images/lunch/l/${dish.id}.webp`} alt="" fill unoptimized priority className="object-contain p-2" />
            </span>
          </Core>
        </span>
      </div>
      <p aria-hidden="true" className="text-center text-4xl font-black tabular-nums"><span ref={number}>0</span><span className="text-xl text-cyan-300">%</span></p>
      <span aria-hidden="true" className="block h-1.5 mt-3 rounded-full bg-white/10 overflow-hidden">
        <span ref={bar} className="block h-full origin-left scale-x-0 bg-gradient-to-r from-cyan-400 to-amber-300" />
      </span>
      <ul ref={log} aria-hidden="true" className="mt-5 space-y-2 text-sm font-bold">
        {lines.map((l) => (
          <li key={l} data-on="false" className="lunch-log flex items-center gap-2"><span className="text-cyan-300">✓</span>{l}</li>
        ))}
      </ul>
      <button type="button" onClick={onDone} className="mx-auto mt-5 px-4 py-2 text-xs font-bold text-slate-400">건너뛰기</button>
    </div>
  );
}
