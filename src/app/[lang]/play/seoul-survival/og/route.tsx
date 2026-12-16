import { ImageResponse } from 'next/og';
import { cjkFontFamily, loadCjkFonts } from '@/lib/ogFonts';
import { LANGS, isLang } from '@/lib/i18n/routing';
import { GAME } from '@/lib/seoulSurvival';

// 1200×630 link preview: /play/seoul-survival/og (Korean, via rewrite), /en/..., built at deploy.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang: rawLang } = await params;
  const lang = isLang(rawLang) ? rawLang : 'ko';
  const ui = GAME.ui;
  const title = ui.title[lang];
  const sub = ui.cardSub[lang];
  const fonts = await loadCjkFonts(`${title}${sub}24hCheck East Point₩150,000%`, 800, lang);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          background: 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 55%, #fef3c7 100%)',
          color: '#1e1b2e',
          fontFamily: cjkFontFamily(lang),
        }}
      >
        <div style={{ display: 'flex', gap: 28, fontSize: 110 }}>
          <span>✈️</span>
          <span>🧳</span>
          <span>🗺️</span>
          <span>🌃</span>
        </div>
        <div style={{ display: 'flex', fontSize: 84 }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 38, color: '#0369a1' }}>{sub}</div>
        <div style={{ display: 'flex', gap: 18, fontSize: 34, marginTop: 6 }}>
          <span style={{ display: 'flex', padding: '8px 24px', borderRadius: 999, background: 'white' }}>🔋 100%</span>
          <span style={{ display: 'flex', padding: '8px 24px', borderRadius: 999, background: 'white' }}>💰 ₩150,000</span>
        </div>
        <div style={{ position: 'absolute', bottom: 26, right: 40, fontSize: 24, color: '#64748b', display: 'flex' }}>Check East Point</div>
      </div>
    ),
    { width: 1200, height: 630, emoji: 'twemoji', fonts }
  );
}
