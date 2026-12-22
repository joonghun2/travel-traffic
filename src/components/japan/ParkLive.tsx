'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PARKS, ParkId, ParkWaits, QUEUE_TIMES_URL, Ride } from '@/lib/japanParks';
import { rideNameKo } from '@/lib/japanRideNames';

type Answer = { fetchedAt: string; parks: ParkWaits[] };

/** Japan and Korea share a time zone (UTC+9), so one clock time reads right for both. */
const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hour12: false });

function waitColor(min: number) {
  if (min >= 60) return 'text-red-600 dark:text-red-400';
  if (min >= 30) return 'text-orange-500 dark:text-orange-400';
  return 'text-emerald-600 dark:text-emerald-400';
}

function RideRows({ rides }: { rides: Ride[] }) {
  return (
    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
      {rides.map((r) => (
        <li key={r.name} className="flex items-center justify-between gap-3 py-2 text-sm">
          <span className="text-gray-800 dark:text-gray-100">{rideNameKo(r.name)}</span>
          <span className={`shrink-0 font-bold tabular-nums ${r.open ? waitColor(r.wait) : 'text-gray-400'}`}>
            {r.open ? (r.wait > 0 ? `${r.wait}분` : '대기 정보 없음') : '운영 중지'}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "Powered by Queue-Times.com": required by the Queue-Times terms wherever their numbers are shown. */
export function QueueTimesCredit() {
  return (
    <p className="text-xs text-gray-500 dark:text-gray-400">
      대기시간 데이터:{' '}
      <a href={QUEUE_TIMES_URL} target="_blank" rel="noopener" className="font-semibold underline hover:text-blue-600">
        Powered by Queue-Times.com
      </a>{' '}
      · 파크가 발표한 공식 대기시간을 5분마다 모은 것이라 실제 줄과 다를 수 있어요.
    </p>
  );
}

function ParkCard({ id, data, detailed, linkToPage }: { id: ParkId; data?: ParkWaits; detailed: boolean; linkToPage: boolean }) {
  const park = PARKS.find((p) => p.id === id)!;
  const open = data?.rides.filter((r) => r.open && r.wait > 0) ?? [];
  const shortest = [...open].sort((a, b) => a.wait - b.wait).slice(0, 5);
  const longest = [...open].sort((a, b) => b.wait - a.wait).slice(0, 5);
  const closed = data && data.openCount === 0;

  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs space-y-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-black text-gray-900 dark:text-white">
          <span aria-hidden="true">{park.emoji}</span> {park.name}
        </h2>
        {data?.updatedAt && <span className="shrink-0 text-[11px] text-gray-400">{clock(data.updatedAt)} 기준</span>}
      </div>

      {!data ? (
        <p className="text-sm text-gray-500">대기시간을 불러오는 중이에요…</p>
      ) : closed ? (
        <p className="text-sm text-gray-600 dark:text-gray-300">지금은 운영 중인 놀이기구가 없어요. 운영 시간이 끝났거나 아직 문을 열지 않았어요.</p>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60">
              <dt className="text-[11px] text-gray-500">운영 중</dt>
              <dd className="text-xl font-black text-gray-900 dark:text-white">{data.openCount}개</dd>
            </div>
            <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60">
              <dt className="text-[11px] text-gray-500">평균 대기</dt>
              <dd className={`text-xl font-black ${data.avgWait !== null ? waitColor(data.avgWait) : 'text-gray-400'}`}>
                {data.avgWait !== null ? `${data.avgWait}분` : '-'}
              </dd>
            </div>
            <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60">
              <dt className="text-[11px] text-gray-500">가장 긴 대기</dt>
              <dd className={`text-xl font-black ${data.maxWait !== null ? waitColor(data.maxWait) : 'text-gray-400'}`}>
                {data.maxWait !== null ? `${data.maxWait}분` : '-'}
              </dd>
            </div>
          </dl>

          {detailed && shortest.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">⏱️ 지금 대기가 짧은 놀이기구</h3>
              <RideRows rides={shortest} />
            </div>
          )}
          {detailed && longest.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">🔥 지금 줄이 가장 긴 놀이기구</h3>
              <RideRows rides={longest} />
            </div>
          )}
          {detailed && (
            <details className="text-sm">
              <summary className="cursor-pointer font-semibold text-blue-600 dark:text-blue-400">전체 놀이기구 {data.rides.length}개 보기</summary>
              <RideRows rides={[...data.rides].sort((a, b) => Number(b.open) - Number(a.open) || b.wait - a.wait)} />
            </details>
          )}
        </>
      )}

      {linkToPage && (
        <Link href={park.page} className="inline-block text-sm font-bold text-blue-600 dark:text-blue-400">
          놀이기구별 대기시간 보기 →
        </Link>
      )}
    </section>
  );
}

/** Live waits for the given parks, fetched in the browser and refreshed every 5 minutes. */
export default function ParkLive({ ids, detailed = true, linkToPage = false }: { ids: ParkId[]; detailed?: boolean; linkToPage?: boolean }) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch('/api/japan-waits')
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((a: Answer) => alive && (setAnswer(a), setFailed(false)))
        .catch(() => alive && setFailed(true));
    load();
    const timer = setInterval(load, 5 * 60_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  if (failed && !answer) {
    return <p className="p-5 rounded-3xl bg-white dark:bg-gray-900 text-sm text-gray-600">지금은 대기시간을 불러올 수 없어요. 잠시 후 다시 확인해 주세요.</p>;
  }
  return (
    <div className="space-y-4">
      {ids.map((id) => (
        <ParkCard key={id} id={id} data={answer?.parks.find((p) => p.id === id)} detailed={detailed} linkToPage={linkToPage} />
      ))}
      <QueueTimesCredit />
    </div>
  );
}
