'use client';

import React from 'react';
import AdSlot from './AdSlot';
import { useTranslation } from '@/lib/i18n/context';

interface NativeInFeedAdCardProps {
  className?: string;
}

/**
 * In-feed slot on the list page. Foreign-language visitors see Travelpayouts links;
 * Korean visitors see nothing (Kakao AdFit was removed 2026-12-08).
 */
export default function NativeInFeedAdCard({ className = '' }: NativeInFeedAdCardProps) {
  const { lang } = useTranslation();
  if (lang === 'ko') return null;
  return <AdSlot width="300" height="250" query="Seoul" subId="list-infeed" className={`py-2 ${className}`} />;
}
