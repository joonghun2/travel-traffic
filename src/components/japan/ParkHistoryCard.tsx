import { QUEUE_TIMES_URL } from '@/lib/japanParks';
import { PARK_HOURS, type ParkHistory } from '@/lib/parkHistory';

// Usual waits by weekday and hour, as plain text and table cells so search engines and AI assistants can read and quote them.

const DOW = ['일', '월', '화', '수', '목', '금', '토'];

const koDate = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
};

/** The records start in the Christmas and New Year season; say so until other weeks outweigh it. */
const holidayHeavy = (data: ParkHistory) => data.from <= '2026-12-25' && data.days < 90;

export default function ParkHistoryCard({ short, data }: { short: string; data: ParkHistory }) {
  const cells = data.usual.flat().filter((w): w is number => w !== null);
  const min = Math.min(...cells);
  const span = Math.max(1, Math.max(...cells) - min);
  const { shortest, longest, rank } = data;

  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs space-y-3">
      <h2 className="text-base font-bold text-gray-900 dark:text-white">{short}는 언제 가면 덜 붐비나요?</h2>
      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-200">
        <li>
          <strong>시간</strong>: {shortest.hour}시대가 평균 {shortest.wait}분으로 대기가 가장 짧고, {longest.hour}시대가 평균 {longest.wait}분으로 가장 길었어요.
        </li>
        <li>
          <strong>요일</strong>:{' '}
          {rank
            ? `${DOW[rank.quietest.dow]}요일이 평균 ${rank.quietest.wait}분으로 가장 짧고, ${DOW[rank.busiest.dow]}요일이 평균 ${rank.busiest.wait}분으로 가장 길었어요.`
            : '아직 기록이 적어서 가장 한산한 요일은 말하기 일러요. 지금까지의 평균은 아래 표에서 볼 수 있어요.'}
        </li>
      </ul>

      <h3 className="text-sm font-bold text-gray-900 dark:text-white">{short} 요일·시간대별 평균 대기시간(분)</h3>
      <table className="w-full table-fixed border-separate border-spacing-[2px] text-center text-[11px] tabular-nums">
        <caption className="sr-only">{short} 요일과 시간대별 놀이기구 평균 대기시간(분)</caption>
        <thead>
          <tr className="text-gray-500 dark:text-gray-400">
            <th scope="col" className="w-7 font-semibold">시</th>
            {PARK_HOURS.map((h) => <th key={h} scope="col" className="font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4, 5, 6, 0].map((dow) => (
            <tr key={dow}>
              <th scope="row" className="font-bold text-gray-700 dark:text-gray-200">{DOW[dow]}</th>
              {data.usual[dow].map((w, i) => (
                <td
                  key={PARK_HOURS[i]}
                  className="h-7 rounded-md font-semibold text-gray-900 dark:text-white"
                  style={w === null ? undefined : { backgroundColor: `rgba(249,115,22,${(0.08 + 0.52 * ((w - min) / span)).toFixed(2)})` }}
                >
                  {w ?? '–'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-gray-600 dark:text-gray-300">
        색이 진할수록 대기가 길어요. 대기시간이 표시된 놀이기구 전체의 평균이라, 인기 놀이기구는 이보다 훨씬 길 수 있어요.
        {holidayHeavy(data) && ' 크리스마스와 연말연시 기록이 들어 있어서 평소와 다를 수 있어요.'}
      </p>
      <p className="text-[11px] text-gray-500 dark:text-gray-400">
        {koDate(data.from)}~{koDate(data.to)}, {data.days}일 동안 약 10분마다 직접 기록한 {data.samples.toLocaleString('en-US')}건의 평균이에요. 원본 대기시간:{' '}
        <a href={QUEUE_TIMES_URL} target="_blank" rel="noopener" className="font-semibold underline hover:text-blue-600">
          Powered by Queue-Times.com
        </a>
      </p>
    </section>
  );
}
