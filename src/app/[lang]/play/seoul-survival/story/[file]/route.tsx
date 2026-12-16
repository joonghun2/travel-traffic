import { ImageResponse } from 'next/og';
import { cjkFontFamily, loadCjkFonts } from '@/lib/ogFonts';
import { LANGS, isLang } from '@/lib/i18n/routing';
import { GAME } from '@/lib/seoulSurvival';

// Instagram Story card for an ending: /play/seoul-survival/story/local.png (Korean, via rewrite), /en/...
// Every language × ending is built at deploy.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => GAME.endings.map((e) => ({ lang, file: `${e.id}.png` })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; file: string }> }) {
  const { lang, file } = await params;
  const ending = GAME.endings.find((e) => `${e.id}.png` === file);
  if (!isLang(lang) || !ending) return new Response('Not found', { status: 404 });
  const ui = GAME.ui;
  const title = ending.title[lang];
  const fonts = await loadCjkFonts(`${ui.title[lang]}${ui.survived[lang]}${title}${ui.storyCta[lang]}Check East Point`, 800, lang);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          // Clear of Instagram's top bar and reply box.
          padding: '220px 72px 240px',
          background: 'linear-gradient(160deg, #e0f2fe 0%, #ede9fe 55%, #fef3c7 100%)',
          color: '#1e1b2e',
          fontFamily: cjkFontFamily(lang),
        }}
      >
        <div style={{ display: 'flex', fontSize: 40, color: '#0369a1' }}>🧳 {ui.title[lang]}</div>
        <div style={{ display: 'flex', fontSize: 340, lineHeight: 1, marginTop: 120 }}>{ending.emoji}</div>
        <div style={{ display: 'flex', textAlign: 'center', fontSize: title.length > 14 ? 76 : 96, lineHeight: 1.15, marginTop: 70 }}>{title}</div>
        <div style={{ display: 'flex', flex: 1 }} />
        <div style={{ display: 'flex', padding: '26px 44px', borderRadius: 999, background: 'linear-gradient(90deg, #0ea5e9, #8b5cf6)', color: 'white', fontSize: 38 }}>
          {ui.storyCta[lang]}
        </div>
        <div style={{ display: 'flex', fontSize: 28, color: '#64748b', marginTop: 28 }}>Check East Point</div>
      </div>
    ),
    { width: 1080, height: 1920, emoji: 'twemoji', fonts }
  );
}
