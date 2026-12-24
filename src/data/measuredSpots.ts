import { Lang, Spot } from '@/types';
import { areaCodeFor } from '@/data/seoulAreaMapping';
import { SPOTS_DATA } from '@/data/spotsData';
import { LANGS, pick } from '@/lib/i18n/routing';
import { getSpotSlug } from '@/lib/slug';

// Which records each Seoul page shows (src/lib/measuredCrowd.ts). Three places are described by hand and also
// get hourly weather (src/lib/seoulWeather.ts); every other place inside an official Seoul area gets the general
// form from measuredSpotFor(). Places outside all areas keep the estimated chart.

export interface MeasuredSpot {
  /** Official Seoul area code the records are kept under. */
  area: string;
  /** Hours in the table. */
  hours: number[];
  /** Hours considered for "least crowded" and "busiest" advice. */
  advice: number[];
  /** Picks the weather advice and the partner link; 'area' has neither. */
  kind: 'park' | 'museum' | 'airport' | 'area';
  /** Set where the place closes on some weekday: its quietest day may simply be the day it is shut, so name none. */
  closes?: boolean;
  place: Record<Lang, string>;
  /** What the score covers, since it is an area and not a head count. */
  scope: Record<Lang, string>;
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const MEASURED_SPOTS: Record<string, MeasuredSpot> = {
  'lotte-world-theme-park-magic-island': {
    area: 'POI005',
    hours: range(10, 21),
    advice: range(10, 20),
    kind: 'park',
    place: { ko: '롯데월드', en: 'Lotte World', ja: 'ロッテワールド', 'zh-cn': '乐天世界', 'zh-tw': '樂天世界' },
    scope: {
      ko: '롯데월드 안 인원이 아니라 주변 지역(잠실 관광특구)의 혼잡도예요.',
      en: 'This is the crowd level of the area around the park (Jamsil Special Tourist Zone), not the number of people inside.',
      ja: '園内の人数ではなく、周辺エリア（蚕室観光特区）の混雑度です。',
      'zh-cn': '这是周边区域（蚕室观光特区）的拥挤度，不是园内人数。',
      'zh-tw': '這是周邊區域（蠶室觀光特區）的擁擠度，不是園內人數。',
    },
  },
  'national-museum-of-korea-mirror-pond': {
    area: 'POI089',
    hours: range(9, 20),
    advice: range(10, 16),
    kind: 'museum',
    place: { ko: '국립중앙박물관', en: 'National Museum of Korea', ja: '国立中央博物館', 'zh-cn': '国立中央博物馆', 'zh-tw': '國立中央博物館' },
    scope: {
      ko: '박물관 안 인원이 아니라 국립중앙박물관·용산가족공원 일대의 혼잡도예요.',
      en: 'This is the crowd level of the area around the museum and Yongsan Family Park, not the number of people inside.',
      ja: '館内の人数ではなく、国立中央博物館・龍山家族公園一帯の混雑度です。',
      'zh-cn': '这是国立中央博物馆和龙山家族公园一带的拥挤度，不是馆内人数。',
      'zh-tw': '這是國立中央博物館和龍山家族公園一帶的擁擠度，不是館內人數。',
    },
  },
  'gimpo-airport': {
    area: 'POI061',
    hours: range(6, 21),
    advice: range(7, 20),
    kind: 'airport',
    place: { ko: '김포공항', en: 'Gimpo Airport', ja: '金浦空港', 'zh-cn': '金浦机场', 'zh-tw': '金浦機場' },
    scope: {
      ko: '보안검색 대기가 아니라 공항과 주변 일대의 혼잡도예요. 쇼핑몰 방문객도 포함될 수 있어요.',
      en: 'This is the crowd level of the airport and its surroundings, not security waits. Shopping mall visitors may be included.',
      ja: '保安検査の待ち時間ではなく、空港と周辺一帯の混雑度です。モールの来店客も含まれる場合があります。',
      'zh-cn': '这是机场及周边一带的拥挤度，不是安检等候时间，可能包含商场顾客。',
      'zh-tw': '這是機場及周邊一帶的擁擠度，不是安檢等候時間，可能包含商場顧客。',
    },
  },
};

/** Hours to compare by kind of place: roughly when people can visit it. */
const HOURS: Record<Spot['category'], Pick<MeasuredSpot, 'hours' | 'advice'>> = {
  palace: { hours: range(9, 20), advice: range(9, 17) },
  attraction: { hours: range(9, 20), advice: range(9, 20) },
  shopping: { hours: range(10, 21), advice: range(10, 20) },
  food: { hours: range(10, 21), advice: range(10, 20) },
  view: { hours: range(10, 21), advice: range(10, 21) },
  nature: { hours: range(8, 21), advice: range(8, 20) },
  neighborhood: { hours: range(7, 22), advice: range(7, 21) },
};

const SCOPE: Record<Lang, { area: string; shared: string }> = {
  ko: { area: '이곳만 센 인원이 아니라 {name} 일대(서울시 공식 집계 구역)의 혼잡도예요.', shared: '{others}도 같은 구역이라 숫자가 같아요.' },
  en: { area: 'This is the crowd level of the official Seoul data area around {name}, not a head count of the place itself.', shared: '{others} lies in the same area, so the figures are the same.' },
  ja: { area: 'この場所だけの人数ではなく、{name}一帯（ソウル市の公式集計エリア）の混雑度です。', shared: '{others}も同じエリアのため、数値は同じです。' },
  'zh-cn': { area: '这是{name}一带（首尔市官方统计区域）的拥挤度，不是该地点本身的人数。', shared: '{others}属于同一区域，因此数值相同。' },
  'zh-tw': { area: '這是{name}一帶（首爾市官方統計區域）的擁擠度，不是該地點本身的人數。', shared: '{others}屬於同一區域，因此數值相同。' },
};

// Palaces, sights and markets often close one day a week; so do Seoul Botanic Park's greenhouse (37) and Seolleung (52).
const mayClose = (spot: Spot) => ['palace', 'attraction', 'food'].includes(spot.category) || spot.id === 37 || spot.id === 52;

const perLang = (fn: (lang: Lang) => string) => Object.fromEntries(LANGS.map((l) => [l, fn(l)])) as Record<Lang, string>;

/** The records to show for a Seoul place, or undefined when it lies outside every official area. */
export function measuredSpotFor(spot: Spot): MeasuredSpot | undefined {
  const byHand = MEASURED_SPOTS[getSpotSlug(spot)];
  if (byHand) return byHand;
  const area = areaCodeFor(spot);
  if (!area) return undefined;
  const others = SPOTS_DATA.filter((s) => s.id !== spot.id && areaCodeFor(s) === area);
  return {
    area,
    ...HOURS[spot.category],
    // Tourists may only walk Bukchon's residential lanes from 10:00 to 17:00.
    ...(spot.id === 5 ? { advice: range(10, 16) } : {}),
    kind: 'area',
    closes: mayClose(spot),
    place: perLang((l) => pick(spot.name, l)),
    scope: perLang((l) => {
      const c = SCOPE[l];
      const shared = others.length ? ` ${c.shared.replace('{others}', others.map((s) => pick(s.name, l)).join(l === 'ko' || l === 'en' ? ', ' : '、'))}` : '';
      return c.area.replace('{name}', pick(spot.name, l)) + shared;
    }),
  };
}
