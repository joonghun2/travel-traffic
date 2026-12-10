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
export const KLOOK_IMAGE_ADS = [
  { slug: 'lotte-world-theme-park-magic-island', title: 'Lotte World Ticket in Seoul', ko: '롯데월드 입장권', image: KLOOK_IMG('q71cmvopjaxnvlrrhm5v/Lotte%20World%20Ticket%20in%20Seoul.jpg') },
  { slug: 'jamsil-lotte-world-mall-seokchon-lake', title: 'Seoul Sky Lotte World Tower Ticket', ko: '서울스카이 전망대 입장권', image: KLOOK_IMG('y58omd1uw0dagq1s0d5a/Seoul%20Sky%20Lotte%20World%20Tower%20Ticket.jpg') },
  { slug: 'n-seoul-tower-namsan-park', title: 'N Seoul Tower Observatory Ticket', ko: 'N서울타워 전망대 입장권', image: KLOOK_IMG('xui9hudopofmrcgtfasl/N%20Seoul%20Tower%20Observatory%20Ticket.jpg') },
  { slug: 'lotte-world-adventure-busan', title: 'Busan Lotte World Ticket', ko: '부산 롯데월드 입장권', image: KLOOK_IMG('cahbjgeurnejj1zvk4uh/Busan%20Lotte%20World%20Ticket.jpg') },
] as const;

/** Klook activity page for one of the KLOOK_IMAGE_ADS products, tracked to this account. */
export const klookActivityLink = (slug: string, lang: Lang, subId: string) =>
  tpLink('klook', `https://www.klook.com/${KLOOK_LOCALE[lang]}activity/${KLOOK_ACTIVITY[slug]}/`, subId);

export const hasKlookProduct = (slug: string) => slug in KLOOK_ACTIVITY;

/** Klook search for tours and tickets around a spot, in the visitor's language. */
export function klookSearchLink(enName: string, subId: string, lang: Lang = 'en') {
  return tpLink('klook', `https://www.klook.com/${KLOOK_LOCALE[lang]}search/result/?query=${encodeURIComponent(searchTerm(enName))}`, subId);
}

/** The spot's Klook product page when it has one, otherwise a Klook search for it. */
export function klookSpotLink(slug: string, enName: string, lang: Lang, subId: string) {
  const activity = KLOOK_ACTIVITY[slug];
  return activity
    ? tpLink('klook', `https://www.klook.com/${KLOOK_LOCALE[lang]}activity/${activity}/`, subId)
    : klookSearchLink(enName, subId, lang);
}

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
