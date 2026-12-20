// Direct marketing-partner links. Keep the short URLs intact for attribution.
const image = (path: string) => `https://dry7pvlp22cox.cloudfront.net/mrt-images-prod/2026/12/${path}?width=480&quality=75`;

export const MRT = {
  lotteWorld: { id: '7525905', title: '롯데월드 어드벤처 종합이용권', href: 'https://myrealt.rip/1Ii2D41', image: image('02/ZjRy/bqJdWFBN4t') },
  seoulSky: { id: '7523022', title: '서울스카이 전망대 입장권', href: 'https://myrealt.rip/1Ii2Gc0', image: image('11/kCxv/bpRgHzhQ6U') },
  nSeoulTower: { id: '6118090', title: 'N서울타워 전망대 이용권', href: 'https://myrealt.rip/1Ii2H9f', image: image('15/AhgH/cJGpBXk6jR.jpg') },
  hanRiverCruise: { id: '7412172', title: '여의도 이랜드 한강투어 크루즈', href: 'https://myrealt.rip/1Ii2I9c', image: image('16/rFZS/DY5inGtl0I') },
};

const tickets = new Map([
  ['lotte-world-theme-park-magic-island', MRT.lotteWorld],
  ['jamsil-lotte-world-mall-seokchon-lake', MRT.seoulSky],
  ['n-seoul-tower-namsan-park', MRT.nSeoulTower],
  ['yeouido-hangang-park', MRT.hanRiverCruise],
]);

export const koreanTicket = (slug: string) => tickets.get(slug);
