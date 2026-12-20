import TicketAnalytics from '@/components/TicketAnalytics';
import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import '../globals.css';
import { TranslationProvider } from '@/lib/i18n/context';
import { ThemeProvider } from '@/lib/theme/ThemeContext';
import SiteFooter from '@/components/SiteFooter';
import { LANGS, SITE_URL, isLang, languageAlternates, localizePath, htmlLang } from '@/lib/i18n/routing';
import { SEO } from '@/lib/i18n/seo';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const seo = SEO[lang];
  const url = `${SITE_URL}${localizePath('/', lang)}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: seo.title,
      template: '%s | Check East Point',
    },
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: 'Check East Point' }],
    creator: 'Check East Point',
    publisher: 'Check East Point',
    alternates: {
      canonical: url,
      languages: languageAlternates('/'),
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url,
      siteName: 'Check East Point',
      locale: seo.ogLocale,
      alternateLocale: LANGS.filter((l) => l !== lang).map((l) => SEO[l].ogLocale),
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: seo.ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: [`${SITE_URL}/og-image.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      other: {
        'naver-site-verification': 'bf142bf867c7b4c6ffc6fd7ec9b8e4a4f355f04e',
      },
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  const homeUrl = `${SITE_URL}${localizePath('/', lang)}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Check East Point',
      alternateName: ['체크이스트포인트', 'SeoulLive'],
      url: homeUrl,
      inLanguage: htmlLang(lang),
      description: SEO[lang].description,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Check East Point',
      url: SITE_URL,
      logo: `${SITE_URL}/icon/512`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Check East Point',
      url: homeUrl,
      inLanguage: htmlLang(lang),
      description: SEO[lang].description,
      applicationCategory: 'TravelApplication',
      operatingSystem: 'All',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
    },
  ];

  return (
    <html lang={htmlLang(lang)} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Travelpayouts Drive (affiliate) - plain head script so their install checker sees it; loads async */}
        <script
          data-cmp-ab="2"
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrldtp.com/NTkyNzUw.js?t=592750";document.head.appendChild(s);})();`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200`}
      >
        <ThemeProvider>
          <TranslationProvider lang={lang}>
            {children}
            <SiteFooter />
          </TranslationProvider>
        </ThemeProvider>
        {/* Google Analytics (gtag.js) - lazyOnload to prioritize LCP and minimize TBT */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-EJC5R171MS"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-EJC5R171MS');
            // Every affiliate link: which placement was clicked (GA adds the blog/SNS source by itself).
            document.addEventListener('click', function(e){
              var a = e.target && e.target.closest && e.target.closest('a[rel~="sponsored"]');
              if (!a) return;
              var id = a.getAttribute('data-sub-id') || '';
              if (!id) try { id = new URL(a.href).searchParams.get('sub_id') || ''; } catch (err) {}
              gtag('event', 'affiliate_click', { item_id: id, link_domain: a.hostname });
            }, true);
          `}
        </Script>
        {/* Vercel Web Analytics: cookieless page views, see the project's Analytics tab. */}
        <Analytics />
        {lang === 'ko' && <TicketAnalytics />}
      </body>
    </html>
  );
}
