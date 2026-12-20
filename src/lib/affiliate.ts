import { koreanTicket, MRT } from './myrealtrip';
import { Lang } from '@/types';

// Travelpayouts account (marker) and project (trs = checkeastpoint.com). Not secrets: they appear in every link.
const MARKER = '797404';
const TRS = '592750';

// Travelpayouts program ids: p = partner, campaign_id = program page id in the dashboard.
const PROGRAMS = {
  klook: { p: '4110', campaignId: '137' },
  airalo: { p: '8310', campaignId: '541' },
} as const;

function tpLink(program: keyof typeof PROGRAMS, url: string, subId: string) {
  const { p, campaignId } = PROGRAMS[program];
  const params = new URLSearchParams({ marker: MARKER, trs: TRS, p, u: url, campaign_id: campaignId, sub_id: subId });
  return `https://tp.media/r?${params}`;
}

/** First part of an English spot name, e.g. "Gyeongbokgung Palace & Gwanghwamun" -> "Gyeongbokgung Palace". */
const searchTerm = (enName: string) => enName.split(/\s*[&(/]\s*/)[0].trim();

/** Klook's path prefix for each site language, so visitors land on Klook in their own language. */
const KLOOK_LOCALE: Record<Lang, string> = { ko: 'ko/', en: 'en-US/', ja: 'ja/', 'zh-cn': 'zh-CN/', 'zh-tw': 'zh-TW/' };

/**
 * Klook product pages for spots with one clear ticket (checked on klook.com 2026-11). A search for these
 * often shows the wrong product first (e.g. "Lotte World" lists Busan's park above Seoul's), so these
 * spots link straight to the product.
 */
const KLOOK_ACTIVITY: Record<string, string> = {
  'lotte-world-theme-park-magic-island': '251-lotte-world-seoul',
  'jamsil-lotte-world-mall-seokchon-lake': '17678-lotte-world-sky-admission',
  'lotte-world-adventure-busan': '75094-lotte-world-busan',
  'n-seoul-tower-namsan-park': '412-n-seoul-tower-seoul',
};

/** The page whose ticket button sits right under the live score (TicketButton). */
export const TOP_TICKET_SLUG = 'lotte-world-theme-park-magic-island';

/** Klook product pictures (each activity's own share image) for the image ad beside the map card. */
const KLOOK_IMG = (path: string) => `https://res.klook.com/images/w_600,h_315,c_fill,q_65/w_60,x_12,y_12,g_south_west,l_Klook_water_br_trans_yhcmh3/activities/${path}`;

export interface KlookImageAd {
  /** Klook activity path, e.g. 251-lotte-world-seoul. */
  activity: string;
  title: string;
  /** Korean title, or null when the product has no Korean Klook page (then it is never shown in Korean). */
  ko: string | null;
  image: string;
}

/**
 * Picture ads matched to the kind of spot (checked on klook.com 2026-12-10): the spot's own ticket where
 * there is one, otherwise the product that fits the place (hanbok at palaces, a cruise on the Han river…).
 */
export const KLOOK_ADS = {
  lotteWorld: { activity: KLOOK_ACTIVITY['lotte-world-theme-park-magic-island'], title: 'Lotte World Ticket in Seoul', ko: '롯데월드 입장권', image: KLOOK_IMG('q71cmvopjaxnvlrrhm5v/Lotte%20World%20Ticket%20in%20Seoul.jpg') },
  seoulSky: { activity: KLOOK_ACTIVITY['jamsil-lotte-world-mall-seokchon-lake'], title: 'Seoul Sky Lotte World Tower Ticket', ko: '서울스카이 전망대 입장권', image: KLOOK_IMG('y58omd1uw0dagq1s0d5a/Seoul%20Sky%20Lotte%20World%20Tower%20Ticket.jpg') },
  nSeoulTower: { activity: KLOOK_ACTIVITY['n-seoul-tower-namsan-park'], title: 'N Seoul Tower Observatory Ticket', ko: 'N서울타워 전망대 입장권', image: KLOOK_IMG('xui9hudopofmrcgtfasl/N%20Seoul%20Tower%20Observatory%20Ticket.jpg') },
  busanLotteWorld: { activity: KLOOK_ACTIVITY['lotte-world-adventure-busan'], title: 'Busan Lotte World Ticket', ko: '부산 롯데월드 입장권', image: KLOOK_IMG('cahbjgeurnejj1zvk4uh/Busan%20Lotte%20World%20Ticket.jpg') },
  hanbok: { activity: '901-hanbok-rental-experience-seoul', title: 'Hanbok Rental near Gyeongbokgung Palace', ko: '경복궁 한복 대여 (원데이한복)', image: KLOOK_IMG('fwrhg02wte1ekaqv8phw/Seoul%20Hanbok%20Rental%20near%20Gyeongbokgung%20Palace%20by%20Oneday%20Hanbok.jpg') },
  hanRiverCruise: { activity: '6874-eland-han-river-cruise-seoul', title: 'Yeouido Eland Hangang River Cruise', ko: '여의도 이랜드 한강유람선', image: KLOOK_IMG('ptfpx8ucmhx773q6igvp/Seoul%20Yeouido%20Eland%20Hangang%20River%20Cruise.jpg') },
  marketFoodTour: { activity: '87680-seoul-food-tour', title: 'Gwangjang Market Street Food Experience', ko: null, image: KLOOK_IMG('eotahec5s2qqotsybfsv/Gwangjang%20Market%20Half-Day%20Street%20Food%20Experience%20with%20Souvenir.jpg') },
  cityTourBus: { activity: '87163-seoul-city-tour-bus-seoul-trip-center-palaces-course-hop-on-hop-off-bus-tour-seoul', title: 'Seoul City Tour Bus (Hop-On Hop-Off)', ko: '서울 시티투어 버스 (도심고궁남산 코스)', image: KLOOK_IMG('f9674uc1u1gisup8a6eq/Seoul%20City%20Tour%20Bus%20Downtown%20Palace%20Namsan%20Hop-On%20Hop-Off%20Tours%20.jpg') },
  busanSkyCapsule: { activity: '133293-haeundae-blueline-park-ticket-in-busan', title: 'Haeundae Blueline Park Sky Capsule & Beach Train', ko: '해운대 블루라인파크 스카이캡슐 & 해변열차', image: KLOOK_IMG('iewij5wcrmvdefurbnuv/Busan%20Haeundae%20Blueline%20Park%20Sky%20Capsule%20%26%20Beach%20Train%20Voucher.jpg') },
  jejuDayTour: { activity: '346-eastern-jeju-discovery-jeju', title: 'Jeju Day Tour: UNESCO Sites, No Shopping', ko: '제주 1일 투어 (유네스코 유적지 & 노쇼핑)', image: KLOOK_IMG('t0tey9ql5ahql0jk3hej/Jeju%20Day%20Tour%20for%20First-Time%20Visitors%20%7C%20UNESCO%20Sites%20%26%20No%20Shopping.jpg') },
} satisfies Record<string, KlookImageAd>;

const koreanAds = new Map([
  [KLOOK_ADS.lotteWorld.activity, MRT.lotteWorld],
  [KLOOK_ADS.seoulSky.activity, MRT.seoulSky],
  [KLOOK_ADS.nSeoulTower.activity, MRT.nSeoulTower],
  [KLOOK_ADS.hanRiverCruise.activity, MRT.hanRiverCruise],
]);
export const koreanAdTicket = (ad: KlookImageAd) => koreanAds.get(ad.activity);

/** A Klook activity page in the visitor's language, tracked to this account. */
export const klookAdLink = (ad: KlookImageAd, lang: Lang, subId: string) =>
  klookActivityLink(ad.activity, lang, subId);

export const hasKlookProduct = (slug: string) => slug in KLOOK_ACTIVITY;

/** Klook search for tours and tickets around a spot, in the visitor's language. */
export function klookSearchLink(enName: string, subId: string, lang: Lang = 'en') {
  return tpLink('klook', `https://www.klook.com/${KLOOK_LOCALE[lang]}search/result/?query=${encodeURIComponent(searchTerm(enName))}`, subId);
}

/** The spot's Klook product page when it has one, otherwise a Klook search for it. */
export function klookSpotLink(slug: string, enName: string, lang: Lang, subId: string) {
  const activity = KLOOK_ACTIVITY[slug];
  return activity
    ? klookActivityLink(activity, lang, subId)
    : klookSearchLink(enName, subId, lang);
}

export function spotTicket(slug: string, enName: string, lang: Lang, subId: string) {
  const product = lang === 'ko' ? koreanTicket(slug) : undefined;
  if (product) {
    return { href: product.href, title: product.title, provider: '마이리얼트립', url: 'https://www.myrealtrip.com', subId: `mrt-${product.id}-${subId}` };
  }
  return { href: klookSpotLink(slug, enName, lang, subId), provider: 'Klook', url: 'https://www.klook.com', subId };
}

/**
 * schema.org booking action for spots with their own ticket product, so AI assistants reading the page
 * data know where the ticket is sold. sub_id "agent-…" tells these bookings apart in Travelpayouts.
 */
export function ticketReserveAction(slug: string, enName: string, lang: Lang) {
  if (!hasKlookProduct(slug) && !(lang === 'ko' && koreanTicket(slug))) return undefined;
  const ticket = spotTicket(slug, enName, lang, `agent-${slug}`);
  return {
    '@type': 'ReserveAction',
    target: { '@type': 'EntryPoint', urlTemplate: ticket.href },
    provider: { '@type': 'Organization', name: ticket.provider, url: ticket.url },
  };
}

/** A Klook activity page in the page's language (e.g. "46604-universal-studios-japan-…"), tracked to this account. */
export function klookActivityLink(activity: string, lang: Lang, subId: string) {
  return tpLink('klook', `https://www.klook.com/${KLOOK_LOCALE[lang]}activity/${activity}/`, subId);
}

/** Airalo's Japan eSIM page in Korean (checked 2026-12-15), for the Japan theme-park pages. */
export const airaloJapanLink = (subId: string) => tpLink('airalo', 'https://www.airalo.com/ko/japan-esim', subId);

/** Adds a Travelpayouts sub_id to a ready-made short link, to see which placement the click came from. */
export const withSubId = (shortLink: string, subId: string) => `${shortLink}?sub_id=${encodeURIComponent(subId)}`;

const AIRALO_PATH: Record<Exclude<Lang, 'ko'>, string> = { en: '', ja: 'ja/', 'zh-cn': 'zh-CN/', 'zh-tw': 'zh-TW/' };

/** Airalo's South Korea eSIM page; only for foreign-language pages (Korean visitors don't need one). */
export function airaloKoreaLink(lang: Lang, subId: string) {
  return lang === 'ko' ? null : tpLink('airalo', `https://www.airalo.com/${AIRALO_PATH[lang]}south-korea-esim`, subId);
}

// Ready-made Travelpayouts short links (made in the dashboard's link generator, account 797404). Each one
// opens the brand's Korea page and is tracked to this account. Regenerate there if a brand changes its URLs.
export type KoreaCity = 'seoul' | 'busan' | 'jeju';

/** Yesim South Korea eSIM (18%, 90-day cookie). */
export const YESIM_KOREA = 'https://yesim.tpo.lv/7VILpm9x';

/** Radical Storage luggage lockers in the city (8%). */
export const LUGGAGE_STORAGE: Record<KoreaCity, string> = {
  seoul: 'https://radicalstorage.tpo.lv/2vdVF1BD',
  busan: 'https://radicalstorage.tpo.lv/yRd3udle',
  jeju: 'https://radicalstorage.tpo.lv/vnsWhuqJ',
};

/** Kiwitaxi private transfer from the city's main airport (Incheon, Gimhae, Jeju) (9-11%). */
export const AIRPORT_TRANSFER: Record<KoreaCity, string> = {
  seoul: 'https://kiwitaxi.tpo.lv/W62azu8p',
  busan: 'https://kiwitaxi.tpo.lv/pNTxqcX5',
  jeju: 'https://kiwitaxi.tpo.lv/3DOHV2R2',
};

/** Localrent car rental in Korea (7.5-10%); offered on Jeju pages, where most visitors drive. */
export const CAR_RENTAL_KOREA = 'https://localrent.tpo.lv/LxiiyvX3';
