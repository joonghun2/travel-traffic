// Direct marketing-partner links. Keep the short URLs intact for attribution.
const photo = (path: string) => `https://dry7pvlp22cox.cloudfront.net/mrt-images-prod/${path}?width=480&quality=75`;
const image = (path: string) => photo(`2026/12/${path}`);

export const MRT = {
  lotteWorld: { id: '7624948', title: '롯데월드 어드벤처 종합이용권', href: 'https://myrealt.rip/1Mo3T64', image: image('30/9pXL/8aVU2MNuVX') },
  seoulSky: { id: '7627288', title: '서울스카이 전망대 입장권', href: 'https://myrealt.rip/1Mo424d', image: image('31/N20d/aNHt5ay8S9') },
  nSeoulTower: { id: '6118090', title: 'N서울타워 전망대 이용권', href: 'https://myrealt.rip/1Ii2H9f', image: image('15/AhgH/cJGpBXk6jR.jpg') },
  // Stand-in since 2027-01-01: the cruise (7412172) is suspended, so this opens the Seoul search (same link as MRT_SEARCH.seoul).
  hanRiverCruise: { id: 'search-seoul', title: '서울 투어·입장권', href: 'https://myrealt.rip/1JgbG49', image: image('16/rFZS/DY5inGtl0I') },
  // Made in the partner page 2026-12-22 (all on sale that day).
  hanbok: { id: '6117029', title: '경복궁 한복 대여 (해와달 한복)', href: 'https://myrealt.rip/1Je8F07', image: photo('2026/08/25/v7kh/1AHET5hFeq') },
  jejuEastBus: { id: '3827559', title: '제주 동부 리무진 버스투어', href: 'https://myrealt.rip/1Je8R43', image: photo('2024/11/04/hfzo/qRxwAfRaLd.jpg') },
  japanEsim: { id: '3456828', title: '일본 이심 (도시락eSIM)', href: 'https://myrealt.rip/1Je8h44', image: photo('2026/07/20/2Abi/ckitP0qZsa.jpg') },
  // These three replaced Adpick links (2026-12-22). The aquarium, Lotte World and Seoul Sky tickets sell until 2027-01-31.
  lotteAquarium: { id: '7624969', title: '롯데월드 아쿠아리움 입장권', href: 'https://myrealt.rip/1Mo3v64', image: image('30/REkH/nQwPGX8Q9t') },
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
