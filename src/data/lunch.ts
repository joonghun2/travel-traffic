// "오늘 점심, 뭐 먹지?" (/play/lunch). Korean only: 54 dishes narrowed to one in four taps.

export const LUNCH_PATH = '/play/lunch';

export type StyleId = 'cool' | 'warm' | 'quick' | 'spicy' | 'clear' | 'bowl' | 'meat' | 'crispy' | 'rich';
export type WeightId = 'light' | 'solid' | 'heavy';

export interface Dish {
  id: string;
  name: string;
  style: StyleId;
  /** Low to high, only compared inside one style: price, time it takes, how well it suits a formal lunch, how strong it tastes. */
  fit: [price: number, time: number, formal: number, kick: number];
  line: string;
  /** Map search word when the dish name alone searches badly. */
  search?: string;
  /** Kind of place to look for when nobody searches for the dish itself (a convenience store, a snack bar). */
  place?: string;
}

export const WEIGHTS: { id: WeightId; label: string; emoji: string; styles: StyleId[] }[] = [
  { id: 'light', label: '가볍게', emoji: '🍃', styles: ['cool', 'warm', 'quick'] },
  { id: 'solid', label: '든든하게', emoji: '🍚', styles: ['spicy', 'clear', 'bowl'] },
  { id: 'heavy', label: '묵직하게', emoji: '🔥', styles: ['meat', 'crispy', 'rich'] },
];

export const STYLES: Record<StyleId, { label: string; emoji: string; type: string; bg: string; season?: 'summer' | 'winter' }> = {
  cool: { label: '시원하게', emoji: '🧊', type: '살얼음 애호가', bg: '#d9eef8', season: 'summer' },
  warm: { label: '따뜻하게', emoji: '♨️', type: '따끈 국물파', bg: '#f8e9cf', season: 'winter' },
  quick: { label: '후딱', emoji: '⚡', type: '속전속결러', bg: '#e3f1d5' },
  spicy: { label: '얼큰하게', emoji: '🌶️', type: '얼큰 수호자', bg: '#fbdccf', season: 'winter' },
  clear: { label: '뜨끈하고 담백하게', emoji: '🍲', type: '뚝배기 장인', bg: '#f3e6d2', season: 'winter' },
  bowl: { label: '밥으로 뚝딱', emoji: '🥢', type: '밥심 장인', bg: '#fdeac0' },
  meat: { label: '고기로', emoji: '🥩', type: '고기 원정대장', bg: '#f7d9d0' },
  crispy: { label: '바삭하게', emoji: '🍤', type: '바삭 감별사', bg: '#fce5bd' },
  rich: { label: '느끼하게', emoji: '🧀', type: '느끼 마니아', bg: '#f6e4c4' },
};

/** Third question; one is drawn per game. Options go from the low end of the axis to the high end. */
export const SITUATIONS: { id: string; ask: string; axis: 0 | 1 | 2 | 3; notFor?: StyleId[]; options: { label: string; emoji: string; title: string }[] }[] = [
  {
    id: 'wallet',
    ask: '지갑 사정은 어때요?',
    axis: 0,
    options: [
      { label: '월급 전날', emoji: '🪙', title: '월급 전날의' },
      { label: '보통', emoji: '💳', title: '평범한 날의' },
      { label: '월급날', emoji: '💸', title: '월급날의' },
    ],
  },
  {
    id: 'time',
    ask: '점심시간은 얼마나 있어요?',
    axis: 1,
    notFor: ['quick'],
    options: [
      { label: '20분 컷', emoji: '🏃', title: '20분 컷' },
      { label: '한 시간', emoji: '🕐', title: '한 시간 꽉 채운' },
      { label: '오늘은 여유', emoji: '😌', title: '여유로운' },
    ],
  },
  {
    id: 'with',
    ask: '누구랑 먹어요?',
    axis: 2,
    options: [
      { label: '혼자', emoji: '🎧', title: '혼밥하는' },
      { label: '동료랑', emoji: '🙌', title: '동료를 이끄는' },
      { label: '부장님이랑', emoji: '👔', title: '부장님을 모신' },
    ],
  },
  {
    id: 'morning',
    ask: '오늘 오전은 어땠어요?',
    axis: 3,
    options: [
      { label: '평화로움', emoji: '🕊️', title: '평화로운' },
      { label: '정신없음', emoji: '🌀', title: '정신없는' },
      { label: '폭발 직전', emoji: '🌋', title: '폭발 직전의' },
    ],
  },
];

export const DISHES: Dish[] = [
  { id: 'naengmyeon', name: '물냉면', style: 'cool', fit: [3, 2, 5, 3], line: '식초 한 바퀴, 겨자 한 줄. 준비 끝났어요.', search: '냉면' },
  { id: 'soba', name: '메밀소바', style: 'cool', fit: [2, 1, 3, 2], line: '담갔다 후루룩, 오후 회의까지 산뜻하게.' },
  { id: 'kongguksu', name: '콩국수', style: 'cool', fit: [1, 3, 4, 1], line: '소금파와 설탕파, 오늘 결판을 내세요.' },
  { id: 'chogye', name: '초계국수', style: 'cool', fit: [4, 4, 2, 4], line: '새콤한 육수에 닭고기까지, 가벼운데 은근히 든든해요.' },
  { id: 'mulhoe', name: '물회', style: 'cool', fit: [6, 6, 6, 6], line: '점심에 바다를 다녀오는 가장 빠른 방법.' },
  { id: 'poke', name: '포케', style: 'cool', fit: [5, 5, 1, 5], line: '색깔이 많으니까 오늘은 건강한 척해도 돼요.' },

  { id: 'janchi', name: '잔치국수', style: 'warm', fit: [1, 1, 2, 3], line: '잔치는 없어도 국수는 있어요.' },
  { id: 'kongnamul', name: '콩나물국밥', style: 'warm', fit: [2, 3, 3, 4], line: '어제 무슨 일이 있었는지는 묻지 않을게요.' },
  { id: 'udon', name: '우동', style: 'warm', fit: [3, 2, 1, 2], line: '통통한 면발이 오후를 붙잡아 줄 거예요.' },
  { id: 'pho', name: '쌀국수', style: 'warm', fit: [4, 4, 4, 5], line: '고수는 넣을까요, 뺄까요? 그것만 정하세요.' },
  { id: 'manduguk', name: '만둣국', style: 'warm', fit: [5, 5, 5, 6], line: '만두 개수를 세는 순간이 오늘의 행복이에요.' },
  { id: 'jeonbokjuk', name: '전복죽', style: 'warm', fit: [6, 6, 6, 1], line: '오늘은 나를 조금 아껴 주는 날.' },

  { id: 'gimbap', name: '김밥', style: 'quick', fit: [3, 1, 5, 2], line: '꼬다리부터 먹어도 아무도 뭐라 안 해요.' },
  { id: 'sandwich', name: '샌드위치', style: 'quick', fit: [5, 5, 6, 3], line: '한 손은 샌드위치, 한 손은 자유.' },
  { id: 'toast', name: '토스트', style: 'quick', fit: [2, 2, 2, 5], line: '설탕 뿌린 길거리 맛, 아는 맛이라 더 무서워요.' },
  { id: 'ramyeon', name: '라면', style: 'quick', fit: [1, 4, 1, 6], line: '계란은 풀까요, 말까요? 오늘의 유일한 회의 안건.', place: '분식집' },
  { id: 'dosirak', name: '편의점 도시락', style: 'quick', fit: [4, 3, 3, 4], line: '전자레인지 2분, 남은 시간은 전부 내 것.', place: '편의점' },
  { id: 'salad', name: '샐러드', style: 'quick', fit: [6, 6, 4, 1], line: '오후 네 시의 과자는 못 본 걸로 할게요.' },

  { id: 'kimchi-jjigae', name: '김치찌개', style: 'spicy', fit: [1, 2, 4, 2], line: '고민은 끝났어요. 이제 공깃밥만 정하면 돼요.' },
  { id: 'sundubu', name: '순두부찌개', style: 'spicy', fit: [2, 1, 3, 1], line: '계란은 톡, 스트레스도 톡.' },
  { id: 'haejangguk', name: '해장국', style: 'spicy', fit: [4, 3, 5, 4], line: '첫 숟갈에 "어우" 소리가 나면 제대로 온 거예요.' },
  { id: 'jjamppong', name: '짬뽕', style: 'spicy', fit: [3, 4, 2, 5], line: '흰옷이라면 앞치마부터 찾으세요.' },
  { id: 'budae', name: '부대찌개', style: 'spicy', fit: [5, 5, 6, 3], line: '라면 사리는 고민하지 말고 추가하세요.' },
  { id: 'malatang', name: '마라탕', style: 'spicy', fit: [6, 6, 1, 6], line: '조금만 담았는데 왜 이 가격일까요?' },

  { id: 'galbitang', name: '갈비탕', style: 'clear', fit: [6, 5, 6, 3], line: '뼈에 붙은 고기까지, 끝까지 집중해 주세요.' },
  { id: 'seolleongtang', name: '설렁탕', style: 'clear', fit: [5, 3, 4, 1], line: '깍두기 국물을 넣는 순간 2막이 시작돼요.' },
  { id: 'doenjang', name: '된장찌개', style: 'clear', fit: [1, 4, 5, 4], line: '밥에 슥슥 비비는 순간 집밥이 돼요.' },
  { id: 'kalguksu', name: '칼국수', style: 'clear', fit: [2, 6, 3, 2], line: '겉절이가 맛있으면 오늘은 성공이에요.' },
  { id: 'gukbap', name: '돼지국밥', style: 'clear', fit: [4, 1, 2, 5], line: '부추 넣고 새우젓 넣고, 말수는 줄어들어요.' },
  { id: 'sundaeguk', name: '순댓국', style: 'clear', fit: [3, 2, 1, 6], line: '들깨 한 숟갈, 다대기 반 숟갈. 나머지는 취향대로.' },

  { id: 'bibimbap', name: '비빔밥', style: 'bowl', fit: [5, 5, 5, 4], line: '복잡한 오전, 고추장 넣고 싹싹 비벼요.' },
  { id: 'kimchi-fried-rice', name: '김치볶음밥', style: 'bowl', fit: [1, 3, 1, 6], line: '계란프라이는 반숙이 진리예요.' },
  { id: 'hoedeopbap', name: '회덮밥', style: 'bowl', fit: [6, 6, 6, 5], line: '밥 한 그릇에 바다 한 접시.' },
  { id: 'curry', name: '카레라이스', style: 'bowl', fit: [4, 2, 3, 1], line: '비벼 먹든 떠먹든, 싸우지만 마세요.', search: '카레' },
  { id: 'baekban', name: '백반정식', style: 'bowl', fit: [3, 4, 4, 2], line: '오늘 반찬이 뭔지는 가 봐야 알아요. 그게 재미죠.', search: '백반' },
  { id: 'buffet', name: '한식뷔페', style: 'bowl', fit: [2, 1, 2, 3], line: '조금씩만 담았는데 접시가 왜 산이 됐을까요?' },

  { id: 'jeyuk', name: '제육볶음', style: 'meat', fit: [1, 1, 2, 5], line: '직장인 점심의 정답지, 1번 문항.' },
  { id: 'bulgogi', name: '불고기백반', style: 'meat', fit: [2, 3, 5, 2], line: '반찬까지 깔리면 오늘은 생일상이에요.', search: '불고기' },
  { id: 'dakgalbi', name: '닭갈비', style: 'meat', fit: [3, 6, 3, 6], line: '볶음밥까지가 한 세트예요. 배를 남겨 두세요.' },
  { id: 'bossam', name: '보쌈정식', style: 'meat', fit: [4, 4, 6, 3], line: '크게 한 쌈 싸면 말은 잠시 쉬어요.', search: '보쌈' },
  { id: 'gyukatsu', name: '규카츠', style: 'meat', fit: [6, 5, 4, 4], line: '한 점씩 굽다 보면 점심이 이벤트가 돼요.' },
  { id: 'steak-bowl', name: '스테이크덮밥', style: 'meat', fit: [5, 2, 1, 1], line: '숟가락으로 먹는 스테이크, 제법 호사스럽죠.' },

  { id: 'donkatsu', name: '돈가스', style: 'crispy', fit: [2, 2, 3, 2], line: '바삭 소리에 오전 일은 잠깐 잊어요.' },
  { id: 'tangsuyuk', name: '탕수육', style: 'crispy', fit: [6, 5, 5, 4], line: '부먹이냐 찍먹이냐, 팀워크가 시험대에 올라요.' },
  { id: 'chicken', name: '치킨', style: 'crispy', fit: [4, 6, 2, 5], line: '저녁까지 못 기다리는 마음, 이해해요.' },
  { id: 'tendon', name: '텐동', style: 'crispy', fit: [3, 3, 4, 3], line: '튀김이 눅눅해지기 전에, 사진은 한 장만.' },
  { id: 'kkanpunggi', name: '깐풍기', style: 'crispy', fit: [5, 4, 6, 6], line: '점심에 요리를 시키는 사람, 멋있어요.' },
  { id: 'fish-cutlet', name: '생선가스', style: 'crispy', fit: [1, 1, 1, 1], line: '타르타르소스는 아끼지 않기로 해요.' },

  { id: 'cream-pasta', name: '크림파스타', style: 'rich', fit: [5, 5, 6, 3], line: '소스까지 싹싹, 빵이 있으면 더 좋고요.' },
  { id: 'pizza', name: '피자', style: 'rich', fit: [6, 6, 4, 4], line: '한 조각만 먹겠다는 말은 안 믿을게요.' },
  { id: 'burger', name: '햄버거', style: 'rich', fit: [4, 3, 2, 5], line: '예쁘게 먹기는 포기하는 게 이기는 거예요.' },
  { id: 'rose-tteokbokki', name: '로제떡볶이', style: 'rich', fit: [2, 4, 1, 6], line: '매콤한데 부드러워요. 오늘 필요한 태도네요.' },
  { id: 'jajangmyeon', name: '짜장면', style: 'rich', fit: [1, 1, 5, 1], line: '이사 안 해도 먹을 수 있어요.' },
  { id: 'ramen', name: '돈코츠라멘', style: 'rich', fit: [3, 2, 3, 2], line: '진한 국물에 차슈 한 장, 말이 필요 없어요.', search: '라멘' },
];

/** Dishes with a full painted scene (/images/lunch/hero/<id>.webp) on the result card. */
export const HERO_IDS = new Set(['kimchi-jjigae', 'donkatsu', 'jeyuk', 'galbitang', 'bibimbap', 'naengmyeon']);

/**
 * Dishes named in recent surveys and order data (checked 2026-12-23); they get a badge and come up more in random picks.
 * JobKorea June 2023 (502 workers): baekban, kimchi-jjigae, convenience-store lunch box, jeyuk, sundubu, sandwich, sundaeguk.
 * Herald Business April 2025 (173 readers): baekban and bibimbap, then seolleongtang and sundaeguk, then kimchi-jjigae.
 * Embrain 2025 (1,000 workers): half eat light, such as salad or a sandwich. Baemin Jan-May 2026: burger orders +14.2%.
 */
export const POPULAR_IDS = new Set(['baekban', 'kimchi-jjigae', 'dosirak', 'jeyuk', 'sundubu', 'sandwich', 'sundaeguk', 'bibimbap', 'seolleongtang', 'salad', 'burger']);

/** The opening pyramid: a mix of every style, widest row last. */
export const COVER_IDS = ['jeyuk', 'baekban', 'kimchi-jjigae', 'sundaeguk', 'bibimbap', 'jajangmyeon', 'donkatsu', 'gimbap', 'naengmyeon', 'cream-pasta', 'burger', 'jjamppong', 'pizza', 'salad'];

/** 1200x630 picture shown when a dish's link is shared. */
export const shareImage = (id: string) => `/images/lunch/share/${id}.jpg`;

export const dishById = (id: string | null | undefined) => DISHES.find((d) => d.id === id);

/** The two dishes that fit an answer (0, 1, 2) best. With nothing filtered out, the answers split a style's six dishes evenly. */
export function finalists(style: StyleId, axis: 0 | 1 | 2 | 3, option: number, allowed: (d: Dish) => boolean): Dish[] {
  const all = DISHES.filter((d) => d.style === style);
  const left = all.filter(allowed);
  const list = (left.length ? left : all).sort((a, b) => a.fit[axis] - b.fit[axis]);
  const from = Math.max(0, Math.min(option * 2, list.length - 2));
  return list.slice(from, from + 2);
}

export function finderLinks(dish: Dish) {
  const word = dish.search ?? dish.name;
  const q = encodeURIComponent(word);
  const mapQuery = encodeURIComponent(dish.place ?? (dish.id === 'buffet' ? word : `${word} 맛집`));
  const maps = [
    { id: 'naver', label: '네이버 지도', note: '내 주변 찾기', color: '#03c75a', href: `https://map.naver.com/p/search/${mapQuery}` },
    { id: 'google', label: '구글 지도', note: '평점으로 보기', color: '#4285f4', href: `https://www.google.com/maps/search/?api=1&query=${mapQuery}` },
  ];
  // Convenience stores and snack bars take no bookings.
  if (dish.place) return maps;
  return [
    ...maps,
    {
      id: 'catchtable',
      label: '캐치테이블',
      note: '예약·줄서기',
      color: '#ff5a1f',
      href: `https://app.catchtable.co.kr/ct/map/search-map?showTabs=true&serviceType=INTEGRATION&keyword=${q}&keywordSearch=${q}&isInitSearch=1`,
    },
  ];
}
