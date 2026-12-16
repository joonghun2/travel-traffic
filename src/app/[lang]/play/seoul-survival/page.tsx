import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL, isLang, languageAlternates, localizePath } from '@/lib/i18n/routing';
import { GAME, SURVIVAL_PATH } from '@/lib/seoulSurvival';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import SeoulSurvival from '@/components/seoul-survival/SeoulSurvival';

// Static page: the whole game runs in the browser.
export const revalidate = false;

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const title = GAME.ui.metaTitle[lang];
  const description = GAME.ui.metaDesc[lang];
  const url = `${SITE_URL}${localizePath(SURVIVAL_PATH, lang)}`;
  return {
    title: { absolute: `${title} | Check East Point` },
    description,
    alternates: { canonical: url, languages: languageAlternates(SURVIVAL_PATH) },
    openGraph: { title, description, url, siteName: 'Check East Point', type: 'website', images: [{ url: `${url}/og`, width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${url}/og`] },
  };
}

export default async function SeoulSurvivalPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d0e12] text-gray-900 dark:text-white flex flex-col pb-24">
      <DashboardHeader />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <SeoulSurvival />
      </main>
      <BottomNav />
    </div>
  );
}
