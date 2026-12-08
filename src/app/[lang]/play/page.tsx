'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import DashboardHeader from '@/components/DashboardHeader';
import BottomNav from '@/components/BottomNav';
import { useTranslation } from '@/lib/i18n/context';
import dynamic from 'next/dynamic';
import { BF_TEXT, busanFoodImage } from '@/data/busanFood';

const AdSlot = dynamic(() => import('@/components/AdSlot'), { ssr: false });

export default function PlayPage() {
  const { lang, t, localePath } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d0e12] text-gray-900 dark:text-white flex flex-col selection:bg-purple-500 selection:text-white pb-24">
      {/* Header */}
      <DashboardHeader />

      {/* Main Play Hub Container */}
      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        {/* Title & Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-bold mb-3">
            <span>🎮</span>
            <span>{t('play.badge')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {t('play.title')}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {t('play.subtitle')}
          </p>
        </div>

        {/* Figma App-Style Menu Cards (Exact match with user design) */}
        <div className="space-y-3.5">
          {/* Card: 여행 능력치 테스트 */}
          <Link
            href={localePath('/play/travel-type')}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-violet-600/60 hover:border-violet-400/80 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7c3aed] via-[#8b5cf6] to-[#c4b5fd] flex items-center justify-center text-2xl sm:text-3xl shadow-md shadow-violet-500/20 flex-shrink-0">
                🧭
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-violet-300 transition-colors">
                    {t('play.card6.title')}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                    {t('play.card6.badge')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                  {t('play.card6.sub')}
                </p>
              </div>
            </div>
            <div className="text-gray-500 group-hover:text-violet-300 group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </Link>

          {/* Card: 부산 음식 올림픽 */}
          <Link
            href={localePath('/play/busan-food-olympics')}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-sky-600/60 hover:border-sky-400/80 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-md shadow-sky-500/20 flex-shrink-0">
                <Image src={busanFoodImage('dwaeji-gukbap')} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-sky-300 transition-colors">
                    {BF_TEXT[lang].cardTitle}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-500/30">
                    NEW
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">{BF_TEXT[lang].cardSub}</p>
              </div>
            </div>
            <div className="text-gray-500 group-hover:text-sky-300 group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </Link>

          {/* Card: 서울 오늘의 메뉴 테스트 */}
          <Link
            href={localePath('/play/seoul-food-test')}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-rose-700/50 hover:border-rose-500/70 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#f43f5e] via-[#ef4444] to-[#f97316] flex items-center justify-center text-2xl sm:text-3xl shadow-md shadow-rose-500/20 flex-shrink-0">
                🍽️
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-rose-400 transition-colors">
                    {t('play.card5.title')}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/30">
                    {t('play.card5.badge')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                  {t('play.card5.sub')}
                </p>
              </div>
            </div>
            <div className="text-gray-500 group-hover:text-rose-300 group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </Link>

          {/* Card: 음식 이상형 월드컵 */}
          <Link
            href={localePath('/play/food-worldcup')}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-amber-700/50 hover:border-amber-500/70 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#f59e0b] via-[#f97316] to-[#f43f5e] flex items-center justify-center text-2xl sm:text-3xl shadow-md shadow-orange-500/20 flex-shrink-0">
                🍗
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-amber-400 transition-colors">
                    {t('play.card4.title')}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    {t('play.card4.badge')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                  {t('play.card4.sub')}
                </p>
              </div>
            </div>
            <div className="text-gray-500 group-hover:text-amber-300 group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </Link>

          {/* Card: 여행 생존 유형 테스트 (static page, same old address) */}
          <a
            href={`/event1/index.html?lang=${lang}`}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-purple-700/50 hover:border-purple-500/70 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6b21a8] via-[#8b5cf6] to-[#a855f7] flex items-center justify-center text-2xl sm:text-3xl shadow-md shadow-purple-500/20 flex-shrink-0">
                ✈️
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-purple-400 transition-colors">
                    {t('play.card2.title')}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                    {t('play.card2.badge')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                  {t('play.card2.sub')}
                </p>
              </div>
            </div>
            <div className="text-gray-500 group-hover:text-purple-300 group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </a>

          {/* Card: 로컬 찐바이브 생존 테스트 (static page, same old address) */}
          <a
            href={`/event2/index.html?lang=${lang}`}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-cyan-700/50 hover:border-cyan-500/70 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0891b2] via-[#06b6d4] to-[#22d3ee] flex items-center justify-center text-2xl sm:text-3xl shadow-md shadow-cyan-500/20 flex-shrink-0">
                🌃
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-cyan-400 transition-colors">
                    {t('play.card3.title')}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                    {t('play.card3.badge')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                  {t('play.card3.sub')}
                </p>
              </div>
            </div>
            <div className="text-gray-500 group-hover:text-cyan-300 group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </a>

          {/* Card 1: 실시간 여행지 혼잡도 확인 */}
          <Link
            href={localePath('/')}
            className="group w-full p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#16171d] hover:bg-gray-50 dark:hover:bg-[#1d1f27] border border-gray-200 dark:border-gray-800/80 hover:border-gray-300 dark:hover:border-gray-700/80 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-4">
              {/* Pink/Red Squircle Icon */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff2a6d] via-[#ff477e] to-[#ff70a6] flex items-center justify-center text-2xl sm:text-3xl shadow-md shadow-rose-500/20 flex-shrink-0">
                🗺️
              </div>
              <div className="text-left">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-rose-400 transition-colors">
                  {t('play.card1.title')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                  {t('play.card1.sub')}
                </p>
              </div>
            </div>
            {/* Arrow Icon */}
            <div className="text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white group-hover:translate-x-1 transition-all flex-shrink-0">
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          </Link>
        </div>

        {/* Tip banner for dwell time */}
        <div className="mt-8 p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-blue-50 dark:from-purple-950/30 dark:via-indigo-950/20 dark:to-blue-950/30 border border-purple-100 dark:border-purple-900/30 text-center">
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            {t('play.tip_prefix')}
            <strong className="text-purple-600 dark:text-purple-400">{t('play.tip_highlight')}</strong>
            {t('play.tip_suffix')}
          </p>
        </div>

        {/* Travel links (foreign-language pages only) */}
        <div className="mt-6">
          <AdSlot unit="DAN-1KAy0L6HlzeWlDlY" width="300" height="250" query="Seoul" subId="play-hub" />
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
