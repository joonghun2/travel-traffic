import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/i18n/routing';
import { DISHES, LUNCH_PATH, dishById, shareImage } from '@/data/lunch';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import LunchPicker from '@/components/lunch/LunchPicker';

// The link a player sends to colleagues: the same game, but its preview shows the chosen dish.
export const revalidate = false;
export const dynamicParams = false;

type Params = Promise<{ lang: string; dish: string }>;

// Names `lang` itself: returning [] for the other languages made Next build no dish page at all.
export function generateStaticParams() {
  return DISHES.map((d) => ({ lang: 'ko', dish: d.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const dish = dishById((await params).dish);
  if (!dish) return {};
  const title = `오늘 점심 ${dish.name}, 콜?`;
  const description = '눌러서 콜 하거나, 메뉴 54개에서 다시 골라 보세요.';
  const image = `${SITE_URL}${shareImage(dish.id)}`;
  return {
    title: { absolute: `${title} | Check East Point` },
    description,
    // Search engines should keep only the game itself.
    alternates: { canonical: `${SITE_URL}${LUNCH_PATH}` },
    openGraph: { title, description, url: `${SITE_URL}${LUNCH_PATH}/${dish.id}`, siteName: 'Check East Point', type: 'website', locale: 'ko_KR', images: [{ url: image, width: 1200, height: 630, alt: dish.name }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function LunchInvitePage({ params }: { params: Params }) {
  const { lang, dish } = await params;
  if (lang !== 'ko' || !dishById(dish)) notFound();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d0e12] text-gray-900 dark:text-white flex flex-col pb-24">
      <DashboardHeader />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 pt-3 sm:pt-8">
        <LunchPicker invite={dish} />
      </main>
      <BottomNav />
    </div>
  );
}
