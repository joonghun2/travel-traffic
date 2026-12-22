import { Lang } from '@/types';
import type { WeatherHour } from '@/lib/seoulWeather';
import { OPEN_HOURS } from '@/lib/measuredCrowd';

// Weather for the rest of today (or tomorrow, in the evening) next to the usual crowd score of the same
// hours. Lotte World's Magic Island is outdoors, so rain and cold change the plan.

interface Copy {
  title: { today: string; tomorrow: string };
  time: string;
  weather: string;
  rain: string;
  crowd: string;
  advice: Record<'rain' | 'snow' | 'cold' | 'hot' | 'fine', string>;
  quiet: string;
  source: string;
}

const COPY: Record<Lang, Copy> = {
  ko: {
    title: { today: '오늘 날씨와 평소 혼잡도', tomorrow: '내일 날씨와 평소 혼잡도' },
    time: '시간', weather: '날씨', rain: '강수', crowd: '혼잡',
    advice: {
      rain: '비 예보가 있어요. 야외인 매직아일랜드는 일부가 멈출 수 있으니 실내부터 계획하세요.',
      snow: '눈 예보가 있어요. 야외인 매직아일랜드는 일부가 멈출 수 있으니 실내부터 계획하세요.',
      cold: '많이 추워요. 야외인 매직아일랜드는 짧게, 실내 위주로 즐기세요.',
      hot: '많이 더워요. 한낮에는 실내에서 쉬고, 야외는 해가 진 뒤가 좋아요.',
      fine: '비나 눈 예보가 없어요. 야외인 매직아일랜드도 계획에 넣어 보세요.',
    },
    quiet: '이 중 평소 가장 덜 붐비는 시간은 {hour}대예요.',
    source: '날씨: 서울시 실시간 도시데이터(잠실) · 혼잡: 같은 요일·시간의 실측 평균',
  },
  en: {
    title: { today: "Today's weather and usual crowds", tomorrow: "Tomorrow's weather and usual crowds" },
    time: 'Hour', weather: 'Sky', rain: 'Rain', crowd: 'Crowd',
    advice: {
      rain: 'Rain is forecast. Some rides on the outdoor Magic Island may stop, so plan the indoor area first.',
      snow: 'Snow is forecast. Some rides on the outdoor Magic Island may stop, so plan the indoor area first.',
      cold: 'It will be very cold. Keep the outdoor Magic Island short and enjoy the indoor area.',
      hot: 'It will be very hot. Stay indoors at midday and go outside after sunset.',
      fine: 'No rain or snow is forecast, so the outdoor Magic Island fits the plan too.',
    },
    quiet: 'Of these, the {hour} hour is usually the least crowded.',
    source: 'Weather: Seoul real-time city data (Jamsil). Crowd: our measured average for the same weekday and hour',
  },
  ja: {
    title: { today: '今日の天気といつもの混雑度', tomorrow: '明日の天気といつもの混雑度' },
    time: '時間', weather: '天気', rain: '降水', crowd: '混雑',
    advice: {
      rain: '雨の予報です。屋外のマジックアイランドは一部が止まることがあるので、屋内から計画しましょう。',
      snow: '雪の予報です。屋外のマジックアイランドは一部が止まることがあるので、屋内から計画しましょう。',
      cold: 'とても寒いです。屋外のマジックアイランドは短めに、屋内中心で楽しみましょう。',
      hot: 'とても暑いです。日中は屋内で過ごし、屋外は日没後がおすすめです。',
      fine: '雨や雪の予報はありません。屋外のマジックアイランドも計画に入れましょう。',
    },
    quiet: 'この中でいつも最も空いているのは{hour}台です。',
    source: '天気：ソウル市リアルタイム都市データ（蚕室）・混雑：同じ曜日と時間の実測平均',
  },
  'zh-cn': {
    title: { today: '今天天气与平时拥挤度', tomorrow: '明天天气与平时拥挤度' },
    time: '时间', weather: '天气', rain: '降水', crowd: '拥挤',
    advice: {
      rain: '预报有雨。室外的魔幻岛部分项目可能停运，建议先安排室内。',
      snow: '预报有雪。室外的魔幻岛部分项目可能停运，建议先安排室内。',
      cold: '天气很冷。室外的魔幻岛少待一会儿，以室内为主。',
      hot: '天气很热。中午待在室内，日落后再去室外。',
      fine: '没有雨雪预报，室外的魔幻岛也可以安排。',
    },
    quiet: '其中{hour}时段平时人最少。',
    source: '天气：首尔市实时城市数据（蚕室）· 拥挤：相同星期和时段的实测平均',
  },
  'zh-tw': {
    title: { today: '今天天氣與平時擁擠度', tomorrow: '明天天氣與平時擁擠度' },
    time: '時間', weather: '天氣', rain: '降水', crowd: '擁擠',
    advice: {
      rain: '預報有雨。戶外的魔幻島部分設施可能停駛，建議先安排室內。',
      snow: '預報有雪。戶外的魔幻島部分設施可能停駛，建議先安排室內。',
      cold: '天氣很冷。戶外的魔幻島少待一會兒，以室內為主。',
      hot: '天氣很熱。中午待在室內，日落後再去戶外。',
      fine: '沒有雨雪預報，戶外的魔幻島也可以安排。',
    },
    quiet: '其中{hour}時段平時人最少。',
    source: '天氣：首爾市即時城市資料（蠶室）· 擁擠：相同星期和時段的實測平均',
  },
};

const ICON: Record<WeatherHour['kind'], string> = { clear: '☀️', cloudy: '⛅', overcast: '☁️', rain: '🌧️', snow: '🌨️' };

function adviceFor(hours: WeatherHour[]): keyof Copy['advice'] {
  if (hours.some((h) => h.kind === 'rain')) return 'rain';
  if (hours.some((h) => h.kind === 'snow')) return 'snow';
  if (hours.some((h) => h.rainChance >= 60)) return 'rain';
  if (Math.max(...hours.map((h) => h.temp)) <= 0) return 'cold';
  if (Math.max(...hours.map((h) => h.temp)) >= 33) return 'hot';
  return 'fine';
}

export default function WeatherCrowdStrip({ lang, weather, usual, formatHour }: {
  lang: Lang;
  weather: WeatherHour[];
  usual: (number | null)[][];
  formatHour: (hour: number) => string;
}) {
  const now = new Date(Date.now() + 9 * 3600 * 1000).toISOString();
  const today = now.slice(0, 10);
  const open = weather.filter((h) => OPEN_HOURS.includes(h.hour) && (h.date > today || h.hour >= Number(now.slice(11, 13))));
  // Few opening hours left today: show tomorrow.
  const todayHours = open.filter((h) => h.date === today);
  const hours = todayHours.length >= 3 ? todayHours : open.filter((h) => h.date > today);
  if (!hours.length) return null;

  const c = COPY[lang];
  const dow = new Date(`${hours[0].date}T00:00:00Z`).getUTCDay();
  const rows = hours.map((h) => ({ ...h, crowd: usual[dow][h.hour] }));
  const rated = rows.filter((r): r is typeof r & { crowd: number } => r.crowd !== null);
  const quiet = rated.length > 1 ? rated.reduce((min, r) => (r.crowd < min.crowd ? r : min)) : null;
  const head = 'w-9 text-left text-[10px] font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap';

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white">🌤️ {c.title[hours[0].date === today ? 'today' : 'tomorrow']}</h3>
      <p className="text-sm text-gray-700 dark:text-gray-200">
        {c.advice[adviceFor(hours)]} {quiet && c.quiet.replace('{hour}', formatHour(quiet.hour))}
      </p>
      <div>
        <table className="w-full table-fixed text-center text-[11px] tabular-nums text-gray-800 dark:text-gray-100">
          <tbody>
            <tr><th scope="row" className={head}>{c.time}</th>{rows.map((r) => <td key={r.hour} className="font-bold">{r.hour}</td>)}</tr>
            <tr><th scope="row" className={head}>{c.weather}</th>{rows.map((r) => <td key={r.hour}><span className="block text-base leading-tight">{r.kind === 'clear' && r.hour >= 18 ? '🌙' : ICON[r.kind]}</span>{r.temp}°</td>)}</tr>
            <tr><th scope="row" className={head}>{c.rain}%</th>{rows.map((r) => <td key={r.hour}>{r.rainChance}</td>)}</tr>
            {rated.length > 0 && <tr><th scope="row" className={head}>{c.crowd}</th>{rows.map((r) => <td key={r.hour} className="font-bold">{r.crowd ?? '–'}</td>)}</tr>}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-gray-500 dark:text-gray-400">{c.source}</p>
    </div>
  );
}
