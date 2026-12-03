import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCAL_COPY } from '@/data/localPairs';
import { SITE_URL, isLang, languageAlternates, localizePath } from '@/lib/i18n/routing';
import { localPairs } from '@/lib/localPairs';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import AdSlot from '@/components/AdSlot';
import { LocalPairList } from '@/components/LocalPairs';

// Static text; crowd levels are fetched in the browser. Blog and SNS posts about local Seoul link here.
export const revalidate = false;

type Params = Promise<{ lang: string }>;
const PATH = '/local';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = LOCAL_COPY[lang];
  const url = `${SITE_URL}${localizePath(PATH, lang)}`;
  const images = [{ url: `${SITE_URL}${localizePath('/spot/seochon-village-tongin-market', lang)}/og`, width: 1200, height: 630, alt: c.title }];
  return {
    title: { absolute: `${c.metaTitle} | Check East Point` },
    description: c.sub,
    alternates: { canonical: url, languages: languageAlternates(PATH) },
    openGraph: { title: c.metaTitle, description: c.sub, url, siteName: 'Check East Point', type: 'article', images },
    twitter: { card: 'summary_large_image', title: c.metaTitle, description: c.sub, images: images.map((i) => i.url) },
  };
}

export default async function LocalPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = LOCAL_COPY[lang];
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <DashboardHeader />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        <header>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">{c.title}</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{c.sub}</p>
        </header>
        <LocalPairList pairs={localPairs(lang)} />
        <AdSlot unit="DAN-dtTgaQki8TeayQUI" width="300" height="250" query="Seoul food tour" subId="local-hub" />
      </main>
      <BottomNav />
    </div>
  );
}
