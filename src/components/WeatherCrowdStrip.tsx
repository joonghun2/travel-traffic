import { Lang } from '@/types';
import type { WeatherHour } from '@/lib/seoulWeather';
import type { MeasuredSpot } from '@/data/measuredSpots';
import { dayLabel, kstToday } from '@/lib/kstDate';
import FreshDay from './FreshDay';

// Weather for the rest of today (or tomorrow, in the evening) next to the usual crowd score of the same
// hours, with one line of advice for the kind of place (park, museum, airport).

interface Copy {
  title: { today: string; tomorrow: string };
  time: string;
  weather: string;
  rain: string;
  crowd: string;
  quiet: string;
  source: string;
}

const COPY: Record<Lang, Copy> = {
  ko: {
    title: { today: '오늘({date}) 날씨와 평소 혼잡도', tomorrow: '내일({date}) 날씨와 평소 혼잡도' },
    time: '시간', weather: '날씨', rain: '강수', crowd: '혼잡',
    quiet: '이 중 평소 가장 덜 붐비는 시간은 {hour}대예요.',
    source: '날씨: 서울시 실시간 도시데이터 · 혼잡: 같은 요일·시간의 실측 평균',
  },
  en: {
    title: { today: "Today's weather ({date}) and usual crowds", tomorrow: "Tomorrow's weather ({date}) and usual crowds" },
    time: 'Hour', weather: 'Sky', rain: 'Rain', crowd: 'Crowd',
    quiet: 'Of these, the {hour} hour is usually the least crowded.',
    source: 'Weather: Seoul real-time city data. Crowd: our measured average for the same weekday and hour',
  },
  ja: {
    title: { today: '今日（{date}）の天気といつもの混雑度', tomorrow: '明日（{date}）の天気といつもの混雑度' },
    time: '時間', weather: '天気', rain: '降水', crowd: '混雑',
    quiet: 'この中でいつも最も空いているのは{hour}台です。',
    source: '天気：ソウル市リアルタイム都市データ・混雑：同じ曜日と時間の実測平均',
  },
  'zh-cn': {
    title: { today: '今天（{date}）天气与平时拥挤度', tomorrow: '明天（{date}）天气与平时拥挤度' },
    time: '时间', weather: '天气', rain: '降水', crowd: '拥挤',
    quiet: '其中{hour}时段平时人最少。',
    source: '天气：首尔市实时城市数据 · 拥挤：相同星期和时段的实测平均',
  },
  'zh-tw': {
    title: { today: '今天（{date}）天氣與平時擁擠度', tomorrow: '明天（{date}）天氣與平時擁擠度' },
    time: '時間', weather: '天氣', rain: '降水', crowd: '擁擠',
    quiet: '其中{hour}時段平時人最少。',
    source: '天氣：首爾市即時城市資料 · 擁擠：相同星期和時段的實測平均',
  },
};

type AdviceKey = 'rain' | 'snow' | 'cold' | 'hot' | 'fine';

const ADVICE: Record<MeasuredSpot['kind'], Record<Lang, Record<AdviceKey, string>>> = {
  park: {
    ko: {
      rain: '비 예보가 있어요. 야외인 매직아일랜드는 일부가 멈출 수 있으니 실내부터 계획하세요.',
      snow: '눈 예보가 있어요. 야외인 매직아일랜드는 일부가 멈출 수 있으니 실내부터 계획하세요.',
      cold: '많이 추워요. 야외인 매직아일랜드는 짧게, 실내 위주로 즐기세요.',
      hot: '많이 더워요. 한낮에는 실내에서 쉬고, 야외는 해가 진 뒤가 좋아요.',
      fine: '비나 눈 예보가 없어요. 야외인 매직아일랜드도 계획에 넣어 보세요.',
    },
    en: {
      rain: 'Rain is forecast. Some rides on the outdoor Magic Island may stop, so plan the indoor area first.',
      snow: 'Snow is forecast. Some rides on the outdoor Magic Island may stop, so plan the indoor area first.',
      cold: 'It will be very cold. Keep the outdoor Magic Island short and enjoy the indoor area.',
      hot: 'It will be very hot. Stay indoors at midday and go outside after sunset.',
      fine: 'No rain or snow is forecast, so the outdoor Magic Island fits the plan too.',
    },
    ja: {
      rain: '雨の予報です。屋外のマジックアイランドは一部が止まることがあるので、屋内から計画しましょう。',
      snow: '雪の予報です。屋外のマジックアイランドは一部が止まることがあるので、屋内から計画しましょう。',
      cold: 'とても寒いです。屋外のマジックアイランドは短めに、屋内中心で楽しみましょう。',
      hot: 'とても暑いです。日中は屋内で過ごし、屋外は日没後がおすすめです。',
      fine: '雨や雪の予報はありません。屋外のマジックアイランドも計画に入れましょう。',
    },
    'zh-cn': {
      rain: '预报有雨。室外的魔幻岛部分项目可能停运，建议先安排室内。',
      snow: '预报有雪。室外的魔幻岛部分项目可能停运，建议先安排室内。',
      cold: '天气很冷。室外的魔幻岛少待一会儿，以室内为主。',
      hot: '天气很热。中午待在室内，日落后再去室外。',
      fine: '没有雨雪预报，室外的魔幻岛也可以安排。',
    },
    'zh-tw': {
      rain: '預報有雨。戶外的魔幻島部分設施可能停駛，建議先安排室內。',
      snow: '預報有雪。戶外的魔幻島部分設施可能停駛，建議先安排室內。',
      cold: '天氣很冷。戶外的魔幻島少待一會兒，以室內為主。',
      hot: '天氣很熱。中午待在室內，日落後再去戶外。',
      fine: '沒有雨雪預報，戶外的魔幻島也可以安排。',
    },
  },
  museum: {
    ko: {
      rain: "비 예보가 있어요. 전시는 실내라 괜찮지만, 거울못 산책엔 우산을 챙기세요.",
      snow: "눈 예보가 있어요. 전시는 실내라 괜찮지만, 거울못 산책길은 미끄러울 수 있어요.",
      cold: "많이 추워요. 실내 전시 위주로 둘러보세요.",
      hot: "많이 더워요. 한낮에는 실내 전시를 보고, 거울못 산책은 늦은 오후가 좋아요.",
      fine: "비나 눈 예보가 없어요. 전시를 보고 거울못 산책까지 하기 좋아요.",
    },
    en: {
      rain: "Rain is forecast. The galleries are indoors, but bring an umbrella for Mirror Pond.",
      snow: "Snow is forecast. The galleries are indoors, but the path around Mirror Pond may be slippery.",
      cold: "It will be very cold. Stick to the indoor galleries.",
      hot: "It will be very hot. See the galleries at midday and save Mirror Pond for late afternoon.",
      fine: "No rain or snow is forecast, so a walk around Mirror Pond fits the plan too.",
    },
    ja: {
      rain: "雨の予報です。展示は屋内なので安心ですが、鏡池の散策には傘を。",
      snow: "雪の予報です。展示は屋内なので安心ですが、鏡池の周りは滑りやすいかもしれません。",
      cold: "とても寒いです。屋内の展示を中心に回りましょう。",
      hot: "とても暑いです。日中は屋内の展示、鏡池の散策は夕方がおすすめです。",
      fine: "雨や雪の予報はありません。展示のあとに鏡池の散策も楽しめます。",
    },
    'zh-cn': {
      rain: "预报有雨。展览在室内不受影响，去镜池散步请带伞。",
      snow: "预报有雪。展览在室内不受影响，镜池周边可能路滑。",
      cold: "天气很冷，以室内展览为主。",
      hot: "天气很热。中午看室内展览，傍晚再去镜池散步。",
      fine: "没有雨雪预报，看完展览还可以去镜池散步。",
    },
    'zh-tw': {
      rain: "預報有雨。展覽在室內不受影響，去鏡池散步請帶傘。",
      snow: "預報有雪。展覽在室內不受影響，鏡池周邊可能路滑。",
      cold: "天氣很冷，以室內展覽為主。",
      hot: "天氣很熱。中午看室內展覽，傍晚再去鏡池散步。",
      fine: "沒有雨雪預報，看完展覽還可以去鏡池散步。",
    },
  },
  airport: {
    ko: {
      rain: "비 예보가 있어요. 공항까지 이동 시간을 넉넉히 잡으세요.",
      snow: "눈 예보가 있어요. 출발 전에 항공사에서 운항 상황을 확인하세요.",
      cold: "많이 추워요. 따뜻하게 입고 출발하세요.",
      hot: "많이 더워요. 이동 중에 마실 물을 챙기세요.",
      fine: "비나 눈 예보가 없어요.",
    },
    en: {
      rain: "Rain is forecast. Allow extra time to get to the airport.",
      snow: "Snow is forecast. Check your flight status with the airline before you leave.",
      cold: "It will be very cold. Dress warmly for the trip.",
      hot: "It will be very hot. Bring water for the trip.",
      fine: "No rain or snow is forecast.",
    },
    ja: {
      rain: "雨の予報です。空港までの移動時間に余裕を持ちましょう。",
      snow: "雪の予報です。出発前に航空会社で運航状況を確認しましょう。",
      cold: "とても寒いです。暖かい服装でお出かけください。",
      hot: "とても暑いです。移動中の飲み物を忘れずに。",
      fine: "雨や雪の予報はありません。",
    },
    'zh-cn': {
      rain: "预报有雨，前往机场请多留些时间。",
      snow: "预报有雪，出发前请向航空公司确认航班状态。",
      cold: "天气很冷，出门请注意保暖。",
      hot: "天气很热，路上请带好饮用水。",
      fine: "没有雨雪预报。",
    },
    'zh-tw': {
      rain: "預報有雨，前往機場請多留些時間。",
      snow: "預報有雪，出發前請向航空公司確認航班狀態。",
      cold: "天氣很冷，出門請注意保暖。",
      hot: "天氣很熱，路上請帶好飲用水。",
      fine: "沒有雨雪預報。",
    },
  },
};

const ICON: Record<WeatherHour['kind'], string> = { clear: '☀️', cloudy: '⛅', overcast: '☁️', rain: '🌧️', snow: '🌨️' };

function adviceFor(hours: WeatherHour[]): AdviceKey {
  if (hours.some((h) => h.kind === 'rain')) return 'rain';
  if (hours.some((h) => h.kind === 'snow')) return 'snow';
  if (hours.some((h) => h.rainChance >= 60)) return 'rain';
  if (Math.max(...hours.map((h) => h.temp)) <= 0) return 'cold';
  if (Math.max(...hours.map((h) => h.temp)) >= 33) return 'hot';
  return 'fine';
}

export default function WeatherCrowdStrip({ lang, spot, weather, usual, formatHour }: {
  lang: Lang;
  spot: MeasuredSpot;
  weather: WeatherHour[];
  usual: (number | null)[][];
  formatHour: (hour: number) => string;
}) {
  const today = kstToday();
  const nowHour = new Date(Date.now() + 9 * 3600 * 1000).getUTCHours();
  const open = weather.filter((h) => spot.hours.includes(h.hour) && (h.date > today || h.hour >= nowHour));
  // Few opening hours left today: show tomorrow.
  const todayHours = open.filter((h) => h.date === today);
  const dayHours = todayHours.length >= 3 ? todayHours : open.filter((h) => h.date > today);
  // A phone fits about 12 columns: show every other hour of a long day.
  const hours = dayHours.length > 12 ? dayHours.filter((_, i) => i % 2 === 0) : dayHours;
  if (!hours.length) return null;

  const c = COPY[lang];
  const dow = new Date(`${hours[0].date}T00:00:00Z`).getUTCDay();
  const rows = hours.map((h) => ({ ...h, crowd: usual[dow][h.hour] }));
  const rated = rows.filter((r): r is typeof r & { crowd: number } => r.crowd !== null);
  const visitable = rated.filter((r) => spot.advice.includes(r.hour));
  const quiet = visitable.length > 1 ? visitable.reduce((min, r) => (r.crowd < min.crowd ? r : min)) : null;
  const head = 'w-9 text-left text-[10px] font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap';

  return (
    <div className="space-y-2">
      <FreshDay ymd={today} />
      <h3 className="text-sm font-bold text-gray-900 dark:text-white">🌤️ {c.title[hours[0].date === today ? 'today' : 'tomorrow'].replace('{date}', dayLabel(lang, hours[0].date))}</h3>
      <p className="text-sm text-gray-700 dark:text-gray-200">
        {ADVICE[spot.kind][lang][adviceFor(dayHours)]} {quiet && c.quiet.replace('{hour}', formatHour(quiet.hour))}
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
