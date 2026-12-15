import { CityId, Lang } from '@/types';

// Text for the trip planner (/play/trip-plan). {x} placeholders are filled by fill().
export interface TripPlanText {
  metaTitle: string;
  metaDesc: string;
  cardTitle: string;
  cardSub: string;
  title: string;
  sub: string;
  qCity: string;
  city: Record<CityId, string>;
  undecided: string;
  qVibe: string;
  vibe: Record<CityId, string>;
  qDays: string;
  qWho: string;
  whoSolo: string;
  whoGroup: string;
  qStyle: string;
  styleFamous: string;
  styleHidden: string;
  qPace: string;
  paceSlow: string;
  paceBusy: string;
  back: string;
  step: string;
  /** Trip length labels for 1–4 days. */
  length: string[];
  recommended: string;
  planTitle: string;
  byType: string;
  byAnswers: string;
  weekday: string;
  weekend: string;
  dayN: string;
  around: string;
  lunch: string;
  dinner: string;
  findFood: string;
  walk: string;
  transit: string;
  drive: string;
  quiet: string;
  normal: string;
  busy: string;
  crowdPage: string;
  forecastPage: string;
  addDay: string;
  removeDay: string;
  shuffle: string;
  share: string;
  copied: string;
  restart: string;
  takeTest: string;
  gems: string;
  map: string;
  ad: string;
  hotel: string;
  hotelSub: string;
  tickets: string;
  ticketsSub: string;
  mustNote: string;
  noteSeoul: string;
  noteForecast: string;
  fromType: string;
  promo: string;
  promoSub: string;
}

const ko: TripPlanText = {
  metaTitle: '나와 맞는 여행 일정 짜기 (서울·부산·제주 하루·1박2일)',
  metaDesc: '몇 가지 질문에 답하면 내 여행 스타일에 맞는 서울·부산·제주 하루, 1박 2일 일정을 덜 붐비는 시간 순서로 짜 드려요.',
  cardTitle: '나와 맞는 여행 일정 짜기',
  cardSub: '서울·부산·제주 하루 / 1박 2일 맞춤 코스',
  title: '나와 맞는 여행 일정 짜기',
  sub: '질문 몇 개면 끝! 내 스타일에 맞는 장소를 덜 붐비는 시간 순서로 묶어 드려요.',
  qCity: '어디로 여행 가기로 하셨나요?',
  city: { seoul: '서울', busan: '부산', jeju: '제주' },
  undecided: '아직 미정이에요',
  qVibe: '어떤 여행이 가장 끌려요?',
  vibe: { seoul: '🏯 궁궐·골목·쇼핑, 볼거리 많은 도시 여행', busan: '🌊 바다 보며 먹고 걷는 여행', jeju: '🌿 자연 속 드라이브, 쉬어 가는 여행' },
  qDays: '며칠 일정인가요?',
  qWho: '누구와 가세요?',
  whoSolo: '혼자 또는 둘이서',
  whoGroup: '친구·가족 여럿이서',
  qStyle: '어떤 곳이 더 좋아요?',
  styleFamous: '꼭 가봐야 할 유명한 곳',
  styleHidden: '덜 알려진 새로운 곳',
  qPace: '하루를 어떻게 보내고 싶어요?',
  paceSlow: '여유롭게 (하루 3곳)',
  paceBusy: '알차게 많이 (하루 4곳)',
  back: '← 이전',
  step: '{n} / {total}',
  length: ['당일치기', '1박 2일', '2박 3일', '3박 4일'],
  recommended: '{city} 여행을 추천해요',
  planTitle: '{city} {length} 일정',
  byType: "여행 유형 '{type}' 기준",
  byAnswers: '답변 기준 · {type}',
  weekday: '평일',
  weekend: '주말',
  dayN: '{n}일차',
  around: '{place} 주변',
  lunch: '점심',
  dinner: '저녁',
  findFood: '근처 맛집 찾기',
  walk: '도보 약 {m}분',
  transit: '대중교통 약 {m}분',
  drive: '차로 약 {m}분',
  quiet: '이곳이 덜 붐비는 시간',
  normal: '보통 시간',
  busy: '이곳이 붐비는 시간',
  crowdPage: '혼잡도 보기',
  forecastPage: '예측 혼잡도',
  addDay: '+ 하루 더 늘리기',
  removeDay: '− 하루 줄이기',
  shuffle: '🔀 다른 코스 보기',
  share: '🔗 일정 링크 복사',
  copied: '복사했어요!',
  restart: '처음부터 다시',
  takeTest: '🧭 여행 유형 테스트로 더 정확하게 맞추기',
  gems: '내 유형에 맞는 숨은 곳',
  map: '지도',
  ad: '광고',
  hotel: '{city} 숙소 보기',
  hotelSub: 'Trip.com 호텔 최저가',
  tickets: '입장권·투어 보기',
  ticketsSub: '{place} (Klook)',
  mustNote: '{place}을(를) 첫날에 넣었어요.',
  noteSeoul: '시간 순서는 각 장소의 평소 혼잡 패턴으로 정했어요. 이동 시간은 직선거리로 어림한 값이라 실제와 다를 수 있고, 운영 시간은 가기 전에 꼭 확인하세요.',
  noteForecast: '부산·제주는 관광공사 예측 혼잡도가 날짜별로 나와요. 장소의 "예측 혼잡도"에서 여행 날짜를 확인하세요. 이동 시간은 직선거리로 어림한 값이에요.',
  fromType: '🗓️ 내 유형 맞춤 하루·1박 2일 일정 짜기',
  promo: '🗓️ 이곳을 넣어서 나와 맞는 일정 짜기',
  promoSub: '하루·1박 2일 코스를 덜 붐비는 순서로',
};

const en: TripPlanText = {
  metaTitle: 'Plan a Trip That Fits You (Seoul, Busan, Jeju: 1–2 Days)',
  metaDesc: 'Answer a few questions and get a one- or two-day Seoul, Busan or Jeju itinerary that fits your travel style, ordered to dodge the crowds.',
  cardTitle: 'Plan a trip that fits you',
  cardSub: 'Seoul, Busan, Jeju: 1–2 day routes',
  title: 'Plan a trip that fits you',
  sub: 'A few quick questions, then a route of places that suit you, in the order that dodges the crowds.',
  qCity: 'Where are you going?',
  city: { seoul: 'Seoul', busan: 'Busan', jeju: 'Jeju' },
  undecided: 'Not decided yet',
  qVibe: 'Which trip sounds best?',
  vibe: { seoul: '🏯 Palaces, alleys and shopping in a big city', busan: '🌊 Eating and walking by the sea', jeju: '🌿 Slow drives through nature' },
  qDays: 'How many days?',
  qWho: 'Who are you travelling with?',
  whoSolo: 'Alone or as a pair',
  whoGroup: 'A group of friends or family',
  qStyle: 'Which places do you prefer?',
  styleFamous: 'The famous must-sees',
  styleHidden: 'Lesser-known new finds',
  qPace: 'How do you like to spend a day?',
  paceSlow: 'Relaxed (3 places a day)',
  paceBusy: 'Packed (4 places a day)',
  back: '← Back',
  step: '{n} / {total}',
  length: ['Day trip', '2 days', '3 days', '4 days'],
  recommended: 'We suggest {city}',
  planTitle: '{city} · {length}',
  byType: "Based on your type '{type}'",
  byAnswers: 'Based on your answers · {type}',
  weekday: 'Weekday',
  weekend: 'Weekend',
  dayN: 'Day {n}',
  around: 'Around {place}',
  lunch: 'Lunch',
  dinner: 'Dinner',
  findFood: 'Find food nearby',
  walk: 'about {m} min walk',
  transit: 'about {m} min by transit',
  drive: 'about {m} min drive',
  quiet: 'a quieter hour here',
  normal: 'an average hour',
  busy: 'a busy hour here',
  crowdPage: 'Crowd level',
  forecastPage: 'Crowd forecast',
  addDay: '+ Add a day',
  removeDay: '− Remove a day',
  shuffle: '🔀 Show another route',
  share: '🔗 Copy plan link',
  copied: 'Copied!',
  restart: 'Start over',
  takeTest: '🧭 Take the travel type test for a better fit',
  gems: 'Hidden places for your type',
  map: 'Map',
  ad: 'Ad',
  hotel: 'Hotels in {city}',
  hotelSub: 'Compare prices on Trip.com',
  tickets: 'Tickets and tours',
  ticketsSub: '{place} (Klook)',
  mustNote: '{place} is on day 1.',
  noteSeoul: "Times follow each place's usual crowd pattern. Travel times are rough straight-line estimates, and please check opening hours before you go.",
  noteForecast: "Busan and Jeju have a day-by-day crowd forecast: open a place's forecast to check your dates. Travel times are rough straight-line estimates.",
  fromType: '🗓️ Plan a 1–2 day trip for your type',
  promo: '🗓️ Plan a trip around this place',
  promoSub: '1–2 day routes in the quietest order',
};

const ja: TripPlanText = {
  ...en,
  metaTitle: '自分に合う旅行プランを作る（ソウル・釜山・済州 日帰り・1泊2日）',
  metaDesc: 'いくつかの質問に答えるだけで、旅のスタイルに合うソウル・釜山・済州の日帰り・1泊2日プランを、混雑を避ける順番で作ります。',
  cardTitle: '自分に合う旅行プラン作り',
  cardSub: 'ソウル・釜山・済州 日帰り／1泊2日コース',
  title: '自分に合う旅行プラン作り',
  sub: '質問に答えるだけ。合いそうな場所を、混雑を避ける順番でまとめます。',
  qCity: 'どこへ旅行しますか？',
  city: { seoul: 'ソウル', busan: '釜山', jeju: '済州' },
  undecided: 'まだ決めていない',
  qVibe: 'どんな旅に惹かれますか？',
  vibe: { seoul: '🏯 宮殿・路地・ショッピングの都市旅', busan: '🌊 海を見ながら食べ歩く旅', jeju: '🌿 自然の中をドライブする癒やし旅' },
  qDays: '何日間ですか？',
  qWho: '誰と行きますか？',
  whoSolo: 'ひとり、または2人',
  whoGroup: '友人・家族と大勢で',
  qStyle: 'どんな場所が好きですか？',
  styleFamous: '外せない有名スポット',
  styleHidden: 'あまり知られていない場所',
  qPace: '1日をどう過ごしたいですか？',
  paceSlow: 'ゆったり（1日3か所）',
  paceBusy: '盛りだくさん（1日4か所）',
  back: '← 戻る',
  length: ['日帰り', '1泊2日', '2泊3日', '3泊4日'],
  recommended: 'おすすめは{city}です',
  planTitle: '{city} {length}プラン',
  byType: '旅行タイプ「{type}」に合わせました',
  byAnswers: '回答に合わせました · {type}',
  weekday: '平日',
  weekend: '週末',
  dayN: '{n}日目',
  around: '{place}周辺',
  lunch: '昼食',
  dinner: '夕食',
  findFood: '近くのグルメを探す',
  walk: '徒歩約{m}分',
  transit: '公共交通で約{m}分',
  drive: '車で約{m}分',
  quiet: 'ここが空きやすい時間',
  normal: 'ふつうの時間',
  busy: 'ここが混みやすい時間',
  crowdPage: '混雑度を見る',
  forecastPage: '混雑予測',
  addDay: '+ 1日増やす',
  removeDay: '− 1日減らす',
  shuffle: '🔀 別のコースを見る',
  share: '🔗 プランのリンクをコピー',
  copied: 'コピーしました！',
  restart: '最初からやり直す',
  takeTest: '🧭 旅行タイプ診断でもっと正確に',
  gems: 'あなたのタイプに合う穴場',
  map: '地図',
  ad: '広告',
  hotel: '{city}のホテル',
  hotelSub: 'Trip.comで料金を比較',
  tickets: 'チケット・ツアー',
  mustNote: '{place}を1日目に入れました。',
  noteSeoul: '時間の順番は各スポットのふだんの混雑パターンで決めています。移動時間は直線距離からの目安です。営業時間は事前にご確認ください。',
  noteForecast: '釜山・済州は日ごとの混雑予測があります。各スポットの「混雑予測」で旅行日を確認してください。移動時間は直線距離からの目安です。',
  fromType: '🗓️ 自分のタイプに合う日帰り・1泊2日プランを作る',
  promo: '🗓️ ここを入れて自分に合うプランを作る',
  promoSub: '日帰り・1泊2日を空いている順番で',
};

const zhCn: TripPlanText = {
  ...en,
  metaTitle: '制定适合我的旅行行程（首尔·釜山·济州 一日·两日）',
  metaDesc: '回答几个问题，就能得到符合你旅行风格的首尔、釜山、济州一日或两日行程，并按避开人潮的顺序安排。',
  cardTitle: '制定适合我的旅行行程',
  cardSub: '首尔·釜山·济州 一日／两日路线',
  title: '制定适合我的旅行行程',
  sub: '回答几个问题，按避开人潮的顺序为你安排合适的地点。',
  qCity: '你要去哪里旅行？',
  city: { seoul: '首尔', busan: '釜山', jeju: '济州' },
  undecided: '还没决定',
  qVibe: '哪种旅行最吸引你？',
  vibe: { seoul: '🏯 宫殿、小巷和购物的城市之旅', busan: '🌊 看海边吃边逛', jeju: '🌿 在大自然中自驾放松' },
  qDays: '几天的行程？',
  qWho: '和谁一起去？',
  whoSolo: '一个人或两个人',
  whoGroup: '和朋友或家人一群人',
  qStyle: '你更喜欢哪种地方？',
  styleFamous: '必去的著名景点',
  styleHidden: '少有人知的新地方',
  qPace: '你想怎样度过一天？',
  paceSlow: '悠闲（每天3处）',
  paceBusy: '充实（每天4处）',
  back: '← 上一步',
  length: ['一日游', '两天一夜', '三天两夜', '四天三夜'],
  recommended: '推荐你去{city}',
  planTitle: '{city} {length}行程',
  byType: '根据旅行类型「{type}」',
  byAnswers: '根据你的回答 · {type}',
  weekday: '工作日',
  weekend: '周末',
  dayN: '第{n}天',
  around: '{place}周边',
  lunch: '午餐',
  dinner: '晚餐',
  findFood: '查找附近美食',
  walk: '步行约{m}分钟',
  transit: '公共交通约{m}分钟',
  drive: '开车约{m}分钟',
  quiet: '这里人较少的时段',
  normal: '一般时段',
  busy: '这里较拥挤的时段',
  crowdPage: '查看拥挤度',
  forecastPage: '拥挤预测',
  addDay: '+ 增加一天',
  removeDay: '− 减少一天',
  shuffle: '🔀 换一条路线',
  share: '🔗 复制行程链接',
  copied: '已复制！',
  restart: '重新开始',
  takeTest: '🧭 做旅行类型测试，推荐更准确',
  gems: '适合你类型的小众景点',
  map: '地图',
  ad: '广告',
  hotel: '{city}酒店',
  hotelSub: '在 Trip.com 比较价格',
  tickets: '门票和旅游团',
  mustNote: '已把{place}安排在第一天。',
  noteSeoul: '时间顺序依据各地点平时的拥挤规律。移动时间按直线距离粗略估算，出发前请确认营业时间。',
  noteForecast: '釜山和济州有按日期的拥挤预测，请在各地点的“拥挤预测”中查看你的日期。移动时间按直线距离粗略估算。',
  fromType: '🗓️ 制定适合我类型的一日·两日行程',
  promo: '🗓️ 把这里加入适合我的行程',
  promoSub: '一日·两日路线，按人少的顺序',
};

const zhTw: TripPlanText = {
  ...zhCn,
  metaTitle: '規劃適合我的旅行行程（首爾·釜山·濟州 一日·兩日）',
  metaDesc: '回答幾個問題，就能得到符合你旅行風格的首爾、釜山、濟州一日或兩日行程，並按避開人潮的順序安排。',
  cardTitle: '規劃適合我的旅行行程',
  cardSub: '首爾·釜山·濟州 一日／兩日路線',
  title: '規劃適合我的旅行行程',
  sub: '回答幾個問題，按避開人潮的順序為你安排合適的地點。',
  qCity: '你要去哪裡旅行？',
  city: { seoul: '首爾', busan: '釜山', jeju: '濟州' },
  undecided: '還沒決定',
  qVibe: '哪種旅行最吸引你？',
  vibe: { seoul: '🏯 宮殿、小巷和購物的城市之旅', busan: '🌊 看海邊吃邊逛', jeju: '🌿 在大自然中自駕放鬆' },
  qDays: '幾天的行程？',
  qWho: '和誰一起去？',
  whoSolo: '一個人或兩個人',
  whoGroup: '和朋友或家人一群人',
  qStyle: '你更喜歡哪種地方？',
  styleFamous: '必去的著名景點',
  styleHidden: '少有人知的新地方',
  qPace: '你想怎樣度過一天？',
  paceSlow: '悠閒（每天3處）',
  paceBusy: '充實（每天4處）',
  back: '← 上一步',
  length: ['一日遊', '兩天一夜', '三天兩夜', '四天三夜'],
  recommended: '推薦你去{city}',
  planTitle: '{city} {length}行程',
  byType: '根據旅行類型「{type}」',
  byAnswers: '根據你的回答 · {type}',
  weekday: '平日',
  weekend: '週末',
  dayN: '第{n}天',
  around: '{place}周邊',
  lunch: '午餐',
  dinner: '晚餐',
  findFood: '查找附近美食',
  walk: '步行約{m}分鐘',
  transit: '大眾運輸約{m}分鐘',
  drive: '開車約{m}分鐘',
  quiet: '這裡人較少的時段',
  normal: '普通時段',
  busy: '這裡較擁擠的時段',
  crowdPage: '查看擁擠度',
  forecastPage: '擁擠預測',
  addDay: '+ 增加一天',
  removeDay: '− 減少一天',
  shuffle: '🔀 換一條路線',
  share: '🔗 複製行程連結',
  copied: '已複製！',
  restart: '重新開始',
  takeTest: '🧭 做旅行類型測驗，推薦更準確',
  gems: '適合你類型的小眾景點',
  map: '地圖',
  ad: '廣告',
  hotel: '{city}飯店',
  hotelSub: '在 Trip.com 比較價格',
  tickets: '門票和旅遊團',
  mustNote: '已把{place}安排在第一天。',
  noteSeoul: '時間順序依據各地點平時的擁擠規律。移動時間按直線距離粗略估算，出發前請確認營業時間。',
  noteForecast: '釜山和濟州有按日期的擁擠預測，請在各地點的「擁擠預測」中查看你的日期。移動時間按直線距離粗略估算。',
  fromType: '🗓️ 規劃適合我類型的一日·兩日行程',
  promo: '🗓️ 把這裡加入適合我的行程',
  promoSub: '一日·兩日路線，按人少的順序',
};

export const TP: Record<Lang, TripPlanText> = { ko, en, ja, 'zh-cn': zhCn, 'zh-tw': zhTw };

export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

export const TRIP_PLAN_PATH = '/play/trip-plan';

/** Link into the planner, e.g. tripPlanHref({ c: 'busan', must: slug }). */
export const tripPlanHref = (q: Record<string, string>) => `${TRIP_PLAN_PATH}?${new URLSearchParams(q)}`;
