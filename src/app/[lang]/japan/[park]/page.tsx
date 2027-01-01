import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/i18n/routing';
import { ParkId } from '@/lib/japanParks';
import { getParkHistory } from '@/lib/parkHistory';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import ParkLive from '@/components/japan/ParkLive';
import ParkHistoryCard from '@/components/japan/ParkHistoryCard';
import JapanBooking, { JapanTrip, japanTicketAction } from '@/components/japan/JapanBooking';

// Korean only; live waits are fetched in the browser. Rebuilt once a day for the weekday and hour averages (USJ).
export const revalidate = 86400;
export const dynamicParams = false;

type Params = Promise<{ lang: string; park: string }>;

interface PageCopy {
  ids: ParkId[];
  title: string;
  desc: string;
  city: string;
  /** Facts from the parks' Klook ticket pages (checked 2026-12-15). */
  tips: string[];
  places: { name: string; alt: string[] }[];
}

const PAGES: Record<JapanTrip, PageCopy> = {
  usj: {
    ids: ['usj'],
    title: 'USJ 혼잡도·실시간 대기시간 (유니버설 스튜디오 재팬)',
    desc: '오사카 유니버설 스튜디오 재팬(USJ)의 지금 혼잡도를 놀이기구별 대기시간으로 5분마다 보여 드려요. 직접 기록한 요일·시간대별 평균 대기시간도 확인하세요.',
    city: 'Osaka',
    tips: [
      '익스프레스 패스는 입장권이 아니에요. 스튜디오 패스(입장권)를 따로 사야 해요.',
      '입장권과 익스프레스 패스 가격은 날짜마다 달라요.',
      '익스프레스 패스는 하루 수량이 정해져 있어서 미리 사는 게 좋아요.',
      '일본은 한국과 시간이 같아서, 위에 보이는 시각이 그대로 현지 시각이에요.',
    ],
    places: [{ name: 'Universal Studios Japan', alt: ['유니버설 스튜디오 재팬', 'USJ', 'ユニバーサル・スタジオ・ジャパン'] }],
  },
  'tokyo-disney': {
    ids: ['tokyo-disneyland', 'tokyo-disneysea'],
    title: '도쿄 디즈니랜드·디즈니씨 실시간 대기시간',
    desc: '도쿄 디즈니랜드와 도쿄 디즈니씨의 놀이기구별 지금 대기시간을 5분마다 한국어로 보여 드려요. 두 파크를 한눈에 비교하세요.',
    city: 'Urayasu',
    tips: [
      '디즈니랜드와 디즈니씨를 같은 날 둘 다 가려면 파크마다 티켓이 따로 필요해요.',
      '입장권 가격은 날짜마다 달라요.',
      '일본은 한국과 시간이 같아서, 위에 보이는 시각이 그대로 현지 시각이에요.',
    ],
    places: [
      { name: 'Tokyo Disneyland', alt: ['도쿄 디즈니랜드', '東京ディズニーランド'] },
      { name: 'Tokyo DisneySea', alt: ['도쿄 디즈니씨', '東京ディズニーシー'] },
    ],
  },
};

const isTrip = (p: string): p is JapanTrip => p in PAGES;

export function generateStaticParams() {
  return Object.keys(PAGES).map((park) => ({ park }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, park } = await params;
  if (lang !== 'ko' || !isTrip(park)) return {};
  const c = PAGES[park];
  const url = `${SITE_URL}/japan/${park}`;
  return {
    title: { absolute: `${c.title} | Check East Point` },
    description: c.desc,
    alternates: { canonical: url },
    openGraph: { title: c.title, description: c.desc, url, siteName: 'Check East Point', type: 'website', locale: 'ko_KR' },
  };
}

export default async function JapanParkPage({ params }: { params: Params }) {
  const { lang, park } = await params;
  if (lang !== 'ko' || !isTrip(park)) notFound();
  const c = PAGES[park];
  const history = park === 'usj' ? await getParkHistory('usj') : null;
  const url = `${SITE_URL}/japan/${park}`;
  const jsonLd = [
    ...c.places.map((p) => ({
      '@context': 'https://schema.org',
      '@type': 'AmusementPark',
      name: p.name,
      alternateName: p.alt,
      address: { '@type': 'PostalAddress', addressLocality: c.city, addressCountry: 'JP' },
      url,
      potentialAction: japanTicketAction(park),
    })),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '일본 테마파크 대기시간', item: `${SITE_URL}/japan` },
        { '@type': 'ListItem', position: 2, name: c.title, item: url },
      ],
    },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DashboardHeader live={false} />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-500 dark:text-gray-400">
          <Link href="/japan" className="hover:text-blue-600">🇯🇵 일본 테마파크 대기시간</Link>
        </nav>
        <header>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">{c.title}</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{c.desc}</p>
        </header>

        <ParkLive ids={c.ids} />

        {history && <ParkHistoryCard short="USJ" data={history} />}

        <JapanBooking page={park} />

        <section className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xs">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">가기 전에 알아 두세요</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-gray-700 dark:text-gray-300 list-disc pl-5">
            {c.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        {!history && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            대기시간을 매일 기록하고 있어요. 기록이 쌓이면 덜 붐비는 요일과 시간도 알려 드릴게요.
          </p>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
