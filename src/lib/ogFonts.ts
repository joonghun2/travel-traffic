// Satori (next/og) has no CJK glyphs, so fetch Google Fonts subsets that
// contain only the characters an image draws.
//
// The build prerenders ~2,400 of these images at once; that many parallel requests to Google
// sometimes time out (ETIMEDOUT) and failed whole deploys. So requests go a few at a time,
// each with a time limit, and a failed one is tried again.
const MAX_PARALLEL = 6;
const TRIES = 4;
const TIMEOUT_MS = 15_000;

let running = 0;
const waiting: (() => void)[] = [];

async function limited<T>(job: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL) await new Promise<void>((go) => waiting.push(go));
  running++;
  try {
    return await job();
  } finally {
    running--;
    waiting.shift()?.();
  }
}

async function fetchWithRetry(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await limited(() => fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) }));
      if (res.ok) return res;
      if (attempt >= TRIES || res.status < 500) return res;
    } catch (e) {
      if (attempt >= TRIES) throw e;
    }
    await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
  }
}

async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetchWithRetry(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`)
    ).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    return await (await fetchWithRetry(src)).arrayBuffer();
  } catch {
    return null;
  }
}

const FONT_FILES: Record<string, [string, string]> = {
  KR: ['Noto+Sans+KR', 'NotoKR'],
  JP: ['Noto+Sans+JP', 'NotoJP'],
  SC: ['Noto+Sans+SC', 'NotoSC'],
  TC: ['Noto+Sans+TC', 'NotoTC'],
};
// Two subsets per language: its own script plus Korean for Korean place names.
const FONTS_FOR: Record<string, string[]> = { ko: ['KR', 'JP'], en: ['KR', 'JP'], ja: ['JP', 'KR'], 'zh-cn': ['SC', 'KR'], 'zh-tw': ['TC', 'KR'] };

export async function loadCjkFonts(text: string, weight: 700 | 800 = 700, lang = 'ko') {
  const fonts = await Promise.all(
    (FONTS_FOR[lang] ?? FONTS_FOR.ko).map((id) => {
      const [family, name] = FONT_FILES[id];
      return loadFont(family, weight, text).then((data) => data && { name, data, weight });
    })
  );
  const loaded = fonts.filter((f): f is NonNullable<typeof f> => f !== null);
  return loaded.length ? loaded : undefined;
}

export const cjkFontFamily = (lang: string) =>
  lang === 'ja'
    ? 'NotoJP, NotoKR, NotoSC'
    : lang === 'zh-cn'
    ? 'NotoSC, NotoTC, NotoKR'
    : lang === 'zh-tw'
    ? 'NotoTC, NotoSC, NotoKR'
    : 'NotoKR, NotoJP, NotoSC';
