import { Lang } from '@/types';

// Text of /seoul/quiet-times. Numbers are filled in from the records (src/lib/quietTimes.ts).

export interface QuietCopy {
  /** Link text elsewhere on the site. */
  link: string;
  title: string;
  metaTitle: string;
  metaDesc: string;
  intro: string;
  unavailable: string;
  today: string;
  /** Sunday first. */
  days: string[];
  dayLong: string[];
  dayHeading: string;
  slots: string[];
  none: string;
  average: string;
  faqTitle: string;
  sat: string;
  sun: string;
  week: string;
  picks: string;
  pickItem: string;
  joiner: string;
  dayQ: string;
  dayA: string;
  busyQ: string;
  busyA: string;
  famousTitle: string;
  famousNote: string;
  place: string;
  weekday: string;
  weekend: string;
  busiestCol: string;
  allDay: string;
  methodTitle: string;
  method: string[];
}

export const QUIET_COPY: Record<Lang, QuietCopy> = {
  ko: {
    link: '요일·시간별 덜 붐비는 곳',
    title: '서울에서 덜 붐비는 곳, 요일·시간별',
    metaTitle: '서울에서 덜 붐비는 곳: 요일·시간별 실측 비교',
    metaDesc: '서울 유명 명소 {n}곳을 {days}일 동안 직접 기록해 비교했어요. 요일과 시간을 고르면 평소 덜 붐비는 곳이 나와요. 토요일 14~17시: {ex}.',
    intro: '서울의 유명한 명소 {n}곳을 {days}일 동안 약 10분마다 직접 기록해 비교했어요. 요일을 고르면 시간대별로 평소 덜 붐비는 곳이 나와요.',
    unavailable: '지금은 기록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.',
    today: '오늘',
    days: ['일', '월', '화', '수', '목', '금', '토'],
    dayLong: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
    dayHeading: '{day}에 덜 붐비는 곳',
    slots: ['오전', '점심', '오후', '저녁'],
    none: '이 시간대에는 여유로운 곳이 없었어요.',
    average: '평균 혼잡도 점수',
    faqTitle: '한눈에 보는 답',
    sat: '토요일 오후에 서울에서 덜 붐비는 곳은 어디인가요?',
    sun: '일요일 오후에 서울에서 덜 붐비는 곳은 어디인가요?',
    week: '평일 오후에 서울에서 덜 붐비는 곳은 어디인가요?',
    picks: '{when} {hours}에는 {list} 순으로 평균 혼잡도 점수가 낮았어요. 점수는 0~100이고 낮을수록 한산해요.',
    pickItem: '{name}({score})',
    joiner: ', ',
    dayQ: '서울 명소는 무슨 요일이 가장 덜 붐비나요?',
    dayA: '정기 휴무일이 있는 곳을 빼고 {hours} 평균을 비교하면 {quiet}이 {q}점으로 가장 낮고, {busy}이 {b}점으로 가장 높았어요.',
    busyQ: '서울 명소 중 가장 붐비는 곳과 시간은 언제인가요?',
    busyA: '비교한 곳 중에서는 {name} 일대의 {day} {hours}가 평균 {score}점으로 가장 붐볐어요.',
    famousTitle: '유명한 곳은 언제 가면 덜 붐빌까요?',
    famousNote: '괄호 안은 평균 혼잡도 점수예요. 이름을 누르면 요일·시간별 표가 나와요.',
    place: '장소', weekday: '평일', weekend: '주말', busiestCol: '가장 붐비는 때', allDay: '종일 비슷',
    methodTitle: '어떻게 비교했나요?',
    method: [
      '{from}부터 {to}까지 서울시 실시간 인구데이터(공공누리 제1유형)를 약 10분마다 기록해 평균을 냈어요.',
      '그 장소만 센 인원이 아니라 서울시가 정한 주변 구역의 혼잡도예요. 가게 줄이나 입장 대기는 알 수 없어요.',
      '지하철역과 덜 알려진 곳은 비교에서 뺐고, 한 칸에 공원은 3곳까지만 넣었어요. 점수가 같으면 더 많이 찾는 곳이 먼저예요.',
      '궁궐 등의 정기 휴무일과 문 닫는 시간대는 뺐어요. 휴무일은 바뀔 수 있으니 가기 전에 확인하세요.',
      '날씨와 계절에 따라 달라져요. 추운 때의 기록이 많으면 한강공원 점수가 낮게 나올 수 있어요. 기록은 매일 늘어나요.',
    ],
  },
  en: {
    link: 'Least crowded places by day and hour',
    title: 'Least crowded places in Seoul, by day and time',
    metaTitle: 'Least Crowded Places in Seoul by Day and Time (Measured)',
    metaDesc: 'We recorded {n} well-known Seoul sights for {days} days. Pick a day and time to see where it is usually calm. Saturday 2-5 PM: {ex}.',
    intro: 'We recorded crowd levels at {n} well-known Seoul places about every 10 minutes for {days} days. Pick a day to see which ones are usually least crowded at each time.',
    unavailable: 'The records cannot be loaded right now. Please try again in a little while.',
    today: 'Today',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    dayLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    dayHeading: 'Least crowded on a {day}',
    slots: ['Morning', 'Midday', 'Afternoon', 'Evening'],
    none: 'None of the places was usually relaxed at this time.',
    average: 'Average crowd score',
    faqTitle: 'Quick answers',
    sat: 'Where is it least crowded in Seoul on a Saturday afternoon?',
    sun: 'Where is it least crowded in Seoul on a Sunday afternoon?',
    week: 'Where is it least crowded in Seoul on a weekday afternoon?',
    picks: '{when}, {hours}, the lowest average crowd scores were at {list}. Scores run from 0 to 100, and lower means calmer.',
    pickItem: '{name} ({score})',
    joiner: ', ',
    dayQ: 'Which day of the week is least crowded at Seoul attractions?',
    dayA: 'Leaving out places with a regular closing day and comparing the average for {hours}, {quiet} was lowest at {q} and {busy} was highest at {b}.',
    busyQ: 'Which Seoul attraction is the most crowded, and when?',
    busyA: 'Of the places we compared, the area around {name} was busiest: {day}, {hours}, with an average score of {score}.',
    famousTitle: 'When are the famous places least crowded?',
    famousNote: 'Average crowd scores in brackets. Open a place to see its full table by day and hour.',
    place: 'Place', weekday: 'Weekdays', weekend: 'Weekends', busiestCol: 'Busiest', allDay: 'Same all day',
    methodTitle: 'How we compared',
    method: [
      'Averages of Seoul Metropolitan Government real-time population data (KOGL Type 1), recorded about every 10 minutes from {from} to {to}.',
      'Scores cover the official area around each place, not a head count of the place itself. They do not show shop queues or entry waits.',
      'Subway stations and lesser-known places are left out, and each list has at most 3 parks. When scores are equal, the more visited place comes first.',
      'Regular closing days and hours of palaces and similar places are left out. They can change, so check before you go.',
      'Weather and season matter: with many cold days on record, riverside parks can score low. The records grow every day.',
    ],
  },
  ja: {
    link: '曜日・時間別の空いている場所',
    title: 'ソウルで空いている場所、曜日・時間別',
    metaTitle: 'ソウルで空いている場所：曜日・時間別の実測比較',
    metaDesc: 'ソウルの有名スポット{n}か所を{days}日間記録して比較。曜日と時間を選ぶと、いつも空いている場所が分かります。土曜14〜17時：{ex}。',
    intro: 'ソウルの有名スポット{n}か所の混雑度を{days}日間、約10分ごとに記録して比べました。曜日を選ぶと、時間帯ごとにいつも空いている場所が分かります。',
    unavailable: '今は記録を読み込めません。しばらくしてからもう一度開いてください。',
    today: '今日',
    days: ['日', '月', '火', '水', '木', '金', '土'],
    dayLong: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
    dayHeading: '{day}に空いている場所',
    slots: ['午前', '昼', '午後', '夜'],
    none: 'この時間帯に空いている場所はありませんでした。',
    average: '平均混雑スコア',
    faqTitle: 'すぐ分かる答え',
    sat: '土曜日の午後、ソウルで空いている場所は？',
    sun: '日曜日の午後、ソウルで空いている場所は？',
    week: '平日の午後、ソウルで空いている場所は？',
    picks: '{when}{hours}は、{list}の順に平均混雑スコアが低くなりました。スコアは0〜100で、低いほど空いています。',
    pickItem: '{name}（{score}）',
    joiner: '、',
    dayQ: 'ソウルの観光地が一番空いているのは何曜日？',
    dayA: '定休日のある場所を除いて{hours}の平均を比べると、{quiet}が{q}で最も低く、{busy}が{b}で最も高くなりました。',
    busyQ: 'ソウルの観光地で最も混む場所と時間は？',
    busyA: '比べた中では、{name}一帯の{day}{hours}が平均{score}で最も混んでいました。',
    famousTitle: '有名な場所はいつ行けば空いている？',
    famousNote: 'かっこ内は平均混雑スコアです。名前を押すと曜日・時間別の表が見られます。',
    place: '場所', weekday: '平日', weekend: '週末', busiestCol: '最も混む時間', allDay: '終日ほぼ同じ',
    methodTitle: '比べ方',
    method: [
      '{from}から{to}まで、ソウル特別市のリアルタイム人口データ（公共ヌリ第1類型）を約10分ごとに記録した平均です。',
      'その場所だけの人数ではなく、ソウル市が定めた周辺エリアの混雑度です。店の行列や入場待ちは分かりません。',
      '地下鉄駅とあまり知られていない場所は除き、公園は1つの枠に3か所までにしました。同点の場合は訪れる人が多い場所が先です。',
      '古宮などの定休日と閉まっている時間帯は除きました。変わることがあるので、行く前に確認してください。',
      '天気や季節で変わります。寒い時期の記録が多いと、漢江公園のスコアは低めに出ることがあります。記録は毎日増えます。',
    ],
  },
  'zh-cn': {
    link: '各星期·时段人少的地方',
    title: '首尔人少的地方：按星期和时段',
    metaTitle: '首尔哪里人少：按星期和时段的实测比较',
    metaDesc: '我们连续{days}天记录了首尔{n}个知名景点。选择星期和时段，就能看到平时人较少的地方。周六14~17点：{ex}。',
    intro: '我们在{days}天里约每10分钟记录一次首尔{n}个知名景点的拥挤度并进行比较。选择星期，即可看到各时段平时人较少的地方。',
    unavailable: '目前无法读取记录，请稍后再试。',
    today: '今天',
    days: ['日', '一', '二', '三', '四', '五', '六'],
    dayLong: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    dayHeading: '{day}人较少的地方',
    slots: ['上午', '中午', '下午', '晚上'],
    none: '这个时段没有平时较空闲的地方。',
    average: '平均拥挤度',
    faqTitle: '快速解答',
    sat: '周六下午首尔哪里人比较少？',
    sun: '周日下午首尔哪里人比较少？',
    week: '工作日下午首尔哪里人比较少？',
    picks: '{when}{hours}，平均拥挤度从低到高依次为{list}。分数为0~100，越低人越少。',
    pickItem: '{name}（{score}）',
    joiner: '、',
    dayQ: '首尔景点星期几人最少？',
    dayA: '排除有固定休息日的地方，比较{hours}的平均值：{quiet}最低，为{q}分；{busy}最高，为{b}分。',
    busyQ: '首尔最拥挤的景点和时段是？',
    busyA: '在我们比较的地方中，{name}一带{day}{hours}最拥挤，平均{score}分。',
    famousTitle: '知名景点什么时候去人较少？',
    famousNote: '括号内为平均拥挤度。点击名称可查看各星期、各时段的表格。',
    place: '地点', weekday: '工作日', weekend: '周末', busiestCol: '最拥挤时段', allDay: '全天差不多',
    methodTitle: '我们如何比较',
    method: [
      '数据为{from}至{to}期间，约每10分钟记录一次首尔特别市实时人口数据（公共Nuri第1类型）的平均值。',
      '这是首尔市划定的周边区域的拥挤度，不是该地点本身的人数，也无法反映店铺排队或入场等候。',
      '地铁站和知名度较低的地方不参与比较，每个时段最多列出3个公园。分数相同时，游客更多的地方排在前面。',
      '已排除古宫等的固定休息日和关闭时段。安排可能变动，出发前请确认。',
      '结果会随天气和季节变化。寒冷时期的记录较多时，汉江公园的分数可能偏低。记录每天都在增加。',
    ],
  },
  'zh-tw': {
    link: '各星期·時段人少的地方',
    title: '首爾人少的地方：依星期和時段',
    metaTitle: '首爾哪裡人少：依星期和時段的實測比較',
    metaDesc: '我們連續{days}天記錄了首爾{n}個知名景點。選擇星期和時段，就能看到平時人較少的地方。週六14~17點：{ex}。',
    intro: '我們在{days}天裡約每10分鐘記錄一次首爾{n}個知名景點的擁擠度並進行比較。選擇星期，即可看到各時段平時人較少的地方。',
    unavailable: '目前無法讀取紀錄，請稍後再試。',
    today: '今天',
    days: ['日', '一', '二', '三', '四', '五', '六'],
    dayLong: ['週日', '週一', '週二', '週三', '週四', '週五', '週六'],
    dayHeading: '{day}人較少的地方',
    slots: ['上午', '中午', '下午', '晚上'],
    none: '這個時段沒有平時較空閒的地方。',
    average: '平均擁擠度',
    faqTitle: '快速解答',
    sat: '週六下午首爾哪裡人比較少？',
    sun: '週日下午首爾哪裡人比較少？',
    week: '平日下午首爾哪裡人比較少？',
    picks: '{when}{hours}，平均擁擠度由低到高依序為{list}。分數為0~100，越低人越少。',
    pickItem: '{name}（{score}）',
    joiner: '、',
    dayQ: '首爾景點星期幾人最少？',
    dayA: '排除有固定休息日的地方，比較{hours}的平均值：{quiet}最低，為{q}分；{busy}最高，為{b}分。',
    busyQ: '首爾最擁擠的景點和時段是？',
    busyA: '在我們比較的地方中，{name}一帶{day}{hours}最擁擠，平均{score}分。',
    famousTitle: '知名景點什麼時候去人較少？',
    famousNote: '括號內為平均擁擠度。點選名稱可查看各星期、各時段的表格。',
    place: '地點', weekday: '平日', weekend: '週末', busiestCol: '最擁擠時段', allDay: '全天差不多',
    methodTitle: '我們如何比較',
    method: [
      '數據為{from}至{to}期間，約每10分鐘記錄一次首爾特別市即時人口資料（公共Nuri第1類型）的平均值。',
      '這是首爾市劃定的周邊區域的擁擠度，不是該地點本身的人數，也無法反映店家排隊或入場等候。',
      '地鐵站和知名度較低的地方不參與比較，每個時段最多列出3個公園。分數相同時，遊客較多的地方排在前面。',
      '已排除古宮等的固定休息日和關閉時段。安排可能變動，出發前請確認。',
      '結果會隨天氣和季節變化。寒冷時期的紀錄較多時，漢江公園的分數可能偏低。紀錄每天都在增加。',
    ],
  },
};
