import { Lang } from '@/types';

type Text = Record<Lang, string>;
export interface LocalPair {
  /** Spot ids in SPOTS_DATA: a famous sight and the everyday neighbourhood next to it. */
  famous: number;
  local: number;
  why: Text;
}

// Only stable facts here (no opening hours, prices or shop names), so nothing goes out of date.
export const LOCAL_PAIRS: LocalPair[] = [
  {
    famous: 3,
    local: 19,
    why: {
      ko: '궁궐 서쪽 골목으로 나가면 낮은 한옥과 동네 시장인 통인시장이 이어져요.',
      en: 'Leave the palace on the west side for low hanok lanes and Tongin Market, where the neighbourhood shops.',
      ja: '宮殿の西側へ出ると、低い韓屋の路地と地元の人が通う通仁市場が続きます。',
      'zh-cn': '从宫殿西侧出去，就是低矮韩屋小巷和街坊常去的通仁市场。',
      'zh-tw': '從宮殿西側出去，就是低矮韓屋小巷和街坊常去的通仁市場。',
    },
  },
  {
    famous: 1,
    local: 27,
    why: {
      ko: '버스킹 거리 다음엔 망원동 주민들이 장 보는 시장에서 간식을 먹어 보세요.',
      en: 'After the buskers, snack your way through the market where Mangwon residents do their grocery shopping.',
      ja: 'ストリートライブの後は、望遠洞の住民が買い物をする市場で食べ歩き。',
      'zh-cn': '看完街头表演，去望远洞居民日常买菜的市场边走边吃。',
      'zh-tw': '看完街頭表演，去望遠洞居民日常買菜的市場邊走邊吃。',
    },
  },
  {
    famous: 2,
    local: 31,
    why: {
      ko: '낮엔 인쇄소와 공구 가게, 저녁엔 맥주와 노가리를 즐기는 골목이에요.',
      en: 'Print shops and tool stores by day; beer and dried pollock in the alleys by evening.',
      ja: '昼は印刷所や工具店、夕方からはビールと干しスケトウダラの路地に。',
      'zh-cn': '白天是印刷厂和五金店，傍晚变成喝啤酒配明太鱼干的小巷。',
      'zh-tw': '白天是印刷廠和五金店，傍晚變成喝啤酒配明太魚乾的小巷。',
    },
  },
  {
    famous: 9,
    local: 102,
    why: {
      ko: '남산 아래 언덕 동네예요. 오르막 골목마다 작은 식당과 카페가 있어요.',
      en: 'A hillside neighbourhood below Namsan, with small restaurants and cafés up every steep lane.',
      ja: '南山のふもとの坂の町。急な路地に小さな食堂やカフェが並びます。',
      'zh-cn': '南山脚下的山坡社区，陡坡小巷里有许多小餐馆和咖啡馆。',
      'zh-tw': '南山腳下的山坡社區，陡坡小巷裡有許多小餐館和咖啡館。',
    },
  },
  {
    famous: 32,
    local: 28,
    why: {
      ko: '소극장이 모인 동네예요. 공연을 보거나 낙산공원 성곽길에서 해 질 녘을 보내세요.',
      en: 'Seoul’s small-theatre district. See a show, or climb to the Naksan Park city wall at dusk.',
      ja: '小劇場が集まる街。公演を見たり、夕暮れに駱山公園の城郭道を歩いたり。',
      'zh-cn': '小剧场聚集的街区。看场演出，或傍晚登上骆山公园的城墙步道。',
      'zh-tw': '小劇場聚集的街區。看場演出，或傍晚登上駱山公園的城牆步道。',
    },
  },
  {
    famous: 12,
    local: 101,
    why: {
      ko: '서울 사람들이 과일, 채소, 한약재를 사러 가는 큰 시장이에요.',
      en: 'Big everyday markets where Seoulites buy fruit, vegetables and traditional herbal medicine.',
      ja: 'ソウルの人が果物や野菜、韓方薬材を買いに行く大きな市場です。',
      'zh-cn': '首尔人日常买水果、蔬菜和韩药材的大型市场。',
      'zh-tw': '首爾人日常買水果、蔬菜和韓藥材的大型市場。',
    },
  },
  {
    famous: 38,
    local: 46,
    why: {
      ko: '석촌호수 뒤쪽, 작은 식당과 카페가 모인 동네 골목이에요.',
      en: 'The streets behind Seokchon Lake, full of small restaurants and cafés.',
      ja: '石村湖の裏手、小さな食堂やカフェが集まる路地です。',
      'zh-cn': '石村湖后面的街巷，聚集了许多小餐馆和咖啡馆。',
      'zh-tw': '石村湖後面的街巷，聚集了許多小餐館和咖啡館。',
    },
  },
  {
    famous: 4,
    local: 22,
    why: {
      ko: '팝업스토어를 본 뒤엔 시민들이 산책하고 돗자리를 펴는 숲에서 쉬어 가세요.',
      en: 'After the pop-up stores, rest in the park where locals stroll and lay out picnic mats.',
      ja: 'ポップアップの後は、市民が散歩しピクニックを楽しむ森でひと休み。',
      'zh-cn': '逛完快闪店，去市民散步、野餐的森林公园歇一歇。',
      'zh-tw': '逛完快閃店，去市民散步、野餐的森林公園歇一歇。',
    },
  },
  {
    famous: 13,
    local: 52,
    why: {
      ko: '빌딩 숲 한가운데 있는 조선 왕릉이에요. 나무 사이로 조용히 걸을 수 있어요.',
      en: 'Joseon royal tombs in the middle of the office towers, with a calm walk under the trees.',
      ja: 'ビル街の真ん中にある朝鮮王陵。木々の間を静かに歩けます。',
      'zh-cn': '高楼之间的朝鲜王陵，可以在树荫下安静散步。',
      'zh-tw': '高樓之間的朝鮮王陵，可以在樹蔭下安靜散步。',
    },
  },
  {
    famous: 7,
    local: 47,
    why: {
      ko: '철공소와 예술가 작업실이 나란히 있는 골목이에요.',
      en: 'Alleys where metal workshops and artists’ studios sit side by side.',
      ja: '鉄工所とアーティストの工房が隣り合う路地です。',
      'zh-cn': '铁工厂与艺术家工作室比邻而居的小巷。',
      'zh-tw': '鐵工廠與藝術家工作室比鄰而居的小巷。',
    },
  },
];

export const LOCAL_COPY: Record<
  Lang,
  { title: string; metaTitle: string; sub: string; famous: string; local: string; more: string; next: string; before: string; tickets: string; disclosure: string; quiz: string; quizSub: string; apart: string }
> = {
  ko: {
    title: '유명한 곳 다음은, 진짜 서울 동네',
    metaTitle: '서울 로컬 코스: 유명 관광지 다음에 갈 진짜 동네 10곳',
    sub: '꼭 가고 싶은 명소 하나, 이어서 갈 서울 사람들의 동네 하나.',
    famous: '유명한 곳',
    local: '로컬 동네',
    more: '10개 코스 모두 보기',
    next: '여기 다음엔 이 동네로',
    before: '함께 가기 좋은 유명한 곳',
    tickets: '입장권·투어 보기',
    disclosure: '제휴 링크예요. 예약하시면 사이트가 작은 수수료를 받지만, 가격은 똑같아요.',
    quiz: '나에게 맞는 로컬 여행지 찾기',
    quizSub: '15문제, 약 3분',
    apart: '직선거리 {d}',
  },
  en: {
    title: 'See the icon. Then go where Seoul lives.',
    metaTitle: 'Local Seoul: 10 Real Neighbourhoods Near Famous Sights',
    sub: 'One sight you came for, one everyday neighbourhood nearby.',
    famous: 'Famous',
    local: 'Local',
    more: 'See all 10 pairs',
    next: 'After this, go local',
    before: 'Pair it with a famous sight',
    tickets: 'Tickets & tours',
    disclosure: 'Affiliate links: we may earn a small commission at no extra cost to you.',
    quiz: 'Find the local Seoul that fits you',
    quizSub: '15 questions, about 3 minutes',
    apart: '{d} in a straight line',
  },
  ja: {
    title: '定番の名所と、その近くの素顔のソウル',
    metaTitle: 'ソウルのローカル旅：有名観光地の近くにある地元の街10選',
    sub: '行きたかった名所を1つ、その近くの地元の街を1つ。',
    famous: '定番の名所',
    local: '地元の街',
    more: '10コースをすべて見る',
    next: 'この次は、地元の街へ',
    before: '一緒に回りたい定番の名所',
    tickets: 'チケット・ツアーを見る',
    disclosure: 'アフィリエイトリンクです。ご予約で当サイトに手数料が入ることがありますが、料金は変わりません。',
    quiz: 'あなたに合うローカルな旅先を診断',
    quizSub: '15問・約3分',
    apart: '直線で{d}',
  },
  'zh-cn': {
    title: '看完名胜，再去首尔人的街区',
    metaTitle: '首尔本地玩法：逛完著名景点再去的10个真实街区',
    sub: '一个必去的名胜，再加上一个首尔人的日常街区。',
    famous: '著名景点',
    local: '本地街区',
    more: '查看全部10条路线',
    next: '逛完这里，去本地街区',
    before: '适合一起逛的著名景点',
    tickets: '门票与一日游',
    disclosure: '推广链接：通过链接预订，本站可能获得少量佣金，价格不变。',
    quiz: '测一测适合你的本地去处',
    quizSub: '15道题，约3分钟',
    apart: '直线距离{d}',
  },
  'zh-tw': {
    title: '看完名勝，再去首爾人的街區',
    metaTitle: '首爾在地玩法：逛完知名景點再去的10個真實街區',
    sub: '一個必去的名勝，再加上一個首爾人的日常街區。',
    famous: '知名景點',
    local: '在地街區',
    more: '查看全部10條路線',
    next: '逛完這裡，去在地街區',
    before: '適合一起逛的知名景點',
    tickets: '門票與一日遊',
    disclosure: '推廣連結：透過連結預訂，本站可能獲得少量佣金，價格不變。',
    quiz: '測一測適合你的在地去處',
    quizSub: '15道題，約3分鐘',
    apart: '直線距離{d}',
  },
};
