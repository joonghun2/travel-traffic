import { Lang } from '@/types';

// Seoul pages that show our own measured crowd table and the area's hourly weather
// (src/lib/measuredCrowd.ts, src/lib/seoulWeather.ts). Other pages keep the estimated chart.

export interface MeasuredSpot {
  /** Official Seoul area code the records are kept under. */
  area: string;
  /** Hours in the table. */
  hours: number[];
  /** Hours considered for "least crowded" and "busiest" advice. */
  advice: number[];
  /** Picks the weather advice. */
  kind: 'park' | 'museum' | 'airport';
  place: Record<Lang, string>;
  /** What the score covers, since it is an area and not a head count. */
  scope: Record<Lang, string>;
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const MEASURED_SPOTS: Record<string, MeasuredSpot> = {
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
