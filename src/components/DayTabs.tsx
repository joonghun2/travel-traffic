'use client';

import { ReactNode, useEffect, useState } from 'react';

/** One panel per weekday (Monday first), opened on today's weekday in Seoul. */
export default function DayTabs({ labels, todayLabel, panels }: { labels: string[]; todayLabel: string; panels: ReactNode[] }) {
  const [active, setActive] = useState(5);
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    const i = (new Date(Date.now() + 9 * 3600 * 1000).getUTCDay() + 6) % 7;
    setToday(i);
    setActive(i);
  }, []);
  return (
    <div>
      <div role="tablist" className="grid grid-cols-7 gap-1">
        {labels.map((l, i) => (
          <button
            key={l}
            type="button"
            role="tab"
            id={`day-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`day-panel-${i}`}
            onClick={() => setActive(i)}
            className={`h-12 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
              active === i ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200'
            }`}
          >
            {l}
            {today === i && <span className="block text-[10px] font-semibold leading-none opacity-80">{todayLabel}</span>}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`day-panel-${i}`} aria-labelledby={`day-tab-${i}`} hidden={active !== i} className="mt-4">
          {p}
        </div>
      ))}
    </div>
  );
}
