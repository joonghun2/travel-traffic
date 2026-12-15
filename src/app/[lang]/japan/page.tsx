import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/i18n/routing';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import ParkLive from '@/components/japan/ParkLive';

// Korean only (Japan trips by Korean travellers); other languages redirect here (next.config).
// Static text; waits are fetched in the browser.
export const revalidate = false;

type Params = Promise<{ lang: string }>;
const URL = `${SITE_URL}/japan`;
const TITLE = '일본 테마파크 실시간 대기시간 (USJ·도쿄 디즈니)';
const DESC = '유니버설 스튜디오 재팬, 도쿄 디즈니랜드, 도쿄 디즈니씨의 지금 대기시간을 5분마다 한국어로 보여 드려요.';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  if ((await params).lang !== 'ko') return {};
  return {
    title: { absolute: `${TITLE} | Check East Point` },
    description: DESC,
    alternates: { canonical: URL },
    openGraph: { title: TITLE, description: DESC, url: URL, siteName: 'Check East Point', type: 'website', locale: 'ko_KR' },
  };
}

export default async function JapanPage({ params }: { params: Params }) {
  if ((await params).lang !== 'ko') notFound();
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <DashboardHeader live={false} />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        <header>
          <p className="text-xs font-bold text-blue-600 dark:text-blue-400">🇯🇵 일본 여행</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">{TITLE}</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{DESC} 일본은 한국과 시간이 같아요.</p>
        </header>
        <ParkLive ids={['usj', 'tokyo-disneyland', 'tokyo-disneysea']} detailed={false} linkToPage />
        <nav className="grid grid-cols-2 gap-3 text-sm font-bold">
          <Link href="/japan/usj" className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-center">
            🎢 USJ 자세히
          </Link>
          <Link href="/japan/tokyo-disney" className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-center">
            🏰 도쿄 디즈니 자세히
          </Link>
        </nav>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          대기시간을 매일 기록하고 있어요. 기록이 쌓이면 덜 붐비는 요일과 시간도 알려 드릴게요.
        </p>
      </main>
      <BottomNav />
    </div>
  );
}
