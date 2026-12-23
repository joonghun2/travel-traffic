import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/i18n/routing';
import { LUNCH_PATH } from '@/data/lunch';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import LunchPicker from '@/components/lunch/LunchPicker';

// Korean only; other languages redirect to their play page (next.config). Everything runs in the browser.
export const revalidate = false;

type Params = Promise<{ lang: string }>;
const URL = `${SITE_URL}${LUNCH_PATH}`;
const IMAGE = `${SITE_URL}/images/lunch/og.jpg`;
const TITLE = '오늘 점심 뭐 먹지? 점심 메뉴 추천';
const DESC = '점심 메뉴 54개에서 네 번만 누르면 딱 하나가 남아요. 귀찮으면 랜덤으로 고르고, 근처 맛집까지 바로 찾아보세요.';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  if ((await params).lang !== 'ko') return {};
  return {
    title: { absolute: `${TITLE} | Check East Point` },
    description: DESC,
    alternates: { canonical: URL },
    openGraph: { title: TITLE, description: DESC, url: URL, siteName: 'Check East Point', type: 'website', locale: 'ko_KR', images: [{ url: IMAGE, width: 1200, height: 630, alt: TITLE }] },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [IMAGE] },
  };
}

export default async function LunchPage({ params }: { params: Params }) {
  if ((await params).lang !== 'ko') notFound();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d0e12] text-gray-900 dark:text-white flex flex-col pb-24">
      <DashboardHeader />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 pt-3 sm:pt-8">
        <LunchPicker />
      </main>
      <BottomNav />
    </div>
  );
}
