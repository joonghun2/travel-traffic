// Direct marketing-partner links. Keep the short URLs intact for attribution.
const photo = (path: string) => `https://dry7pvlp22cox.cloudfront.net/mrt-images-prod/${path}?width=480&quality=75`;
const image = (path: string) => photo(`2026/12/${path}`);

export const MRT = {
  lotteWorld: { id: '7525905', title: '롯데월드 어드벤처 종합이용권', href: 'https://myrealt.rip/1Ii2D41', image: image('02/ZjRy/bqJdWFBN4t') },
  seoulSky: { id: '7523022', title: '서울스카이 전망대 입장권', href: 'https://myrealt.rip/1Ii2Gc0', image: image('11/kCxv/bpRgHzhQ6U') },
  nSeoulTower: { id: '6118090', title: 'N서울타워 전망대 이용권', href: 'https://myrealt.rip/1Ii2H9f', image: image('15/AhgH/cJGpBXk6jR.jpg') },
  hanRiverCruise: { id: '7412172', title: '여의도 이랜드 한강투어 크루즈', href: 'https://myrealt.rip/1Ii2I9c', image: image('16/rFZS/DY5inGtl0I') },
  // Made in the partner page 2026-12-22 (all four on sale that day).
  hanbok: { id: '6117029', title: '경복궁 한복 대여 (해와달 한복)', href: 'https://myrealt.rip/1Je8F07', image: photo('2026/08/25/v7kh/1AHET5hFeq') },
  jejuEastBus: { id: '3827559', title: '제주 동부 리무진 버스투어', href: 'https://myrealt.rip/1Je8R43', image: photo('2024/11/04/hfzo/qRxwAfRaLd.jpg') },
  usj: { id: '6082857', title: '오사카 USJ 1일 입장권', href: 'https://myrealt.rip/1Je8Za8', image: photo('2026/08/27/aySD/qyiYdTuX3J.jpg') },
  japanEsim: { id: '3456828', title: '일본 이심 (도시락eSIM)', href: 'https://myrealt.rip/1Je8h44', image: photo('2026/07/20/2Abi/ckitP0qZsa.jpg') },
  // These three replaced Adpick links (2026-12-22). The aquarium and Lotte World tickets sell until 2026-12-31.
  lotteAquarium: { id: '7520904', title: '롯데월드 아쿠아리움 입장권', href: 'https://myrealt.rip/1Jgaxc6', image: image('02/nzyc/yW2T51ivL8') },
  schoolUniform: { id: '3886184', title: '잠실 감성교복 대여 (잠실본점)', href: 'https://myrealt.rip/1Jgb3a6', image: photo('2024/11/27/CRwB/BxDqFvvgeZ.jpg') },
  lotteIceRink: { id: '6116971', title: '롯데월드 아이스링크', href: 'https://myrealt.rip/1Jgb5d9', image: photo('2026/10/19/yD2s/RN8hlEjuT6') },
};

/** MyRealTrip search result pages, for "see more" rows. */
export const MRT_SEARCH = {
  lotteWorld: { id: 'search-lotte-world', title: '롯데월드 검색', href: 'https://myrealt.rip/1Jgb671' },
  seoul: { id: 'search-seoul', title: '서울 검색', href: 'https://myrealt.rip/1JgbG49' },
};

const tickets = new Map([
  ['lotte-world-theme-park-magic-island', MRT.lotteWorld],
  ['jamsil-lotte-world-mall-seokchon-lake', MRT.seoulSky],
  ['n-seoul-tower-namsan-park', MRT.nSeoulTower],
  ['yeouido-hangang-park', MRT.hanRiverCruise],
]);

export const koreanTicket = (slug: string) => tickets.get(slug);
