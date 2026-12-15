import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL, isLang, languageAlternates, localizePath } from '@/lib/i18n/routing';
import { TP, TRIP_PLAN_PATH } from '@/data/tripPlanText';
import { planGems, planSpots } from '@/lib/tripPlanData';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import TripPlanner from '@/components/trip-plan/TripPlanner';

// Static page: the plan is built in the browser from the spot list below (no AI, no ISR writes).
export const revalidate = false;

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const T = TP[lang];
  const url = `${SITE_URL}${localizePath(TRIP_PLAN_PATH, lang)}`;
  return {
    title: { absolute: `${T.metaTitle} | Check East Point` },
    description: T.metaDesc,
    alternates: { canonical: url, languages: languageAlternates(TRIP_PLAN_PATH) },
    openGraph: { title: T.metaTitle, description: T.metaDesc, url, siteName: 'Check East Point', type: 'website', images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: T.metaTitle }] },
  };
}

export default async function TripPlanPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d0e12] text-gray-900 dark:text-white flex flex-col pb-24">
      <DashboardHeader />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <TripPlanner spots={planSpots(lang)} gems={planGems(lang)} />
      </main>
      <BottomNav />
    </div>
  );
}
