import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lang } from '@/types';
import { QUIET_COPY } from '@/data/quietTimesCopy';
import { SEOUL_SPOTS } from '@/data/spots/seoul';
import { formatHour } from '@/lib/formatHour';
import { SITE_URL, htmlLang, isLang, languageAlternates, localizePath, pick } from '@/lib/i18n/routing';
import { TRANSLATIONS } from '@/lib/i18n/translations';
import type { Pattern } from '@/lib/measuredCrowd';
import { isFlat } from '@/lib/measuredText';
import { QuietPick, QuietTimes, SLOTS, getQuietTimes } from '@/lib/quietTimes';
import { getSpotSlug } from '@/lib/slug';
import AdSlot from '@/components/AdSlot';
import BottomNav from '@/components/BottomNav';
import DashboardHeader from '@/components/DashboardHeader';
import DayTabs from '@/components/DayTabs';

// Rendered per visit from the summary kept for a day (getQuietTimes): built pages would stop the deploy, or stay
// empty for hours, when the records cannot be read at that moment.
export const dynamic = 'force-dynamic';
export const preferredRegion = 'icn1';

type Params = Promise<{ lang: string }>;
const PATH = '/seoul/quiet-times';
const AFTERNOON = 2;

const byId = new Map(SEOUL_SPOTS.map((s) => [s.id, s]));
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
const nameOf = (id: number, lang: Lang) => pick(byId.get(id)!.name, lang);
const hoursText = (lang: Lang, from: number, to: number) => `${formatHour(lang, from)}–${formatHour(lang, to)}`;
const slotHours = (lang: Lang, slot: number) => hoursText(lang, SLOTS[slot][0], SLOTS[slot][SLOTS[slot].length - 1] + 1);
const listText = (lang: Lang, picks: QuietPick[]) =>
  picks.slice(0, 4).map((p) => fill(QUIET_COPY[lang].pickItem, { name: nameOf(p.id, lang), score: p.score })).join(QUIET_COPY[lang].joiner);

function answers(lang: Lang, d: QuietTimes): { q: string; a: string }[] {
  const c = QUIET_COPY[lang];
  const afternoon = (q: string, when: string, picks: QuietPick[]) =>
    picks.length ? [{ q, a: fill(c.picks, { when, hours: slotHours(lang, AFTERNOON), list: listText(lang, picks) }) }] : [];
  const lowest = d.dayAverage.indexOf(Math.min(...d.dayAverage));
  const highest = d.dayAverage.indexOf(Math.max(...d.dayAverage));
  return [
    ...afternoon(c.sat, c.dayLong[6], d.byDay[6][AFTERNOON]),
    ...afternoon(c.sun, c.dayLong[0], d.byDay[0][AFTERNOON]),
    ...afternoon(c.week, c.weekday, d.weekday[AFTERNOON]),
    ...(lowest === highest
      ? []
      : [{ q: c.dayQ, a: fill(c.dayA, { hours: hoursText(lang, 10, 21), quiet: c.dayLong[lowest], q: d.dayAverage[lowest], busy: c.dayLong[highest], b: d.dayAverage[highest] }) }]),
    { q: c.busyQ, a: fill(c.busyA, { name: nameOf(d.busiest.id, lang), day: c.dayLong[d.busiest.dow], hours: slotHours(lang, d.busiest.slot), score: d.busiest.score }) },
  ];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = QUIET_COPY[lang];
  const d = await getQuietTimes();
  const url = `${SITE_URL}${localizePath(PATH, lang)}`;
  const description = d
    ? fill(c.metaDesc, { n: d.places, days: d.days, ex: d.byDay[6][AFTERNOON].slice(0, 2).map((p) => nameOf(p.id, lang)).join(c.joiner) })
    : c.title;
  return {
    title: { absolute: `${c.metaTitle} | Check East Point` },
    description,
    alternates: { canonical: url, languages: languageAlternates(PATH) },
    openGraph: { title: c.metaTitle, description, url, siteName: 'Check East Point', type: 'article', images: [`${SITE_URL}/og-image.png`] },
    ...(!d && { robots: { index: false } }),
  };
}

export default async function QuietTimesPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = QUIET_COPY[lang];
  const d = await getQuietTimes();
  const cityName = TRANSLATIONS[lang]['map.city.seoul'];
  const card = 'rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5';
  const h2 = 'text-lg font-black text-gray-900 dark:text-white';
  const spotLink = (id: number) => localizePath(`/spot/${getSpotSlug(byId.get(id)!)}`, lang);
  const faq = d ? answers(lang, d) : [];
  const quietCell = (p: Pattern) => (isFlat(p) ? c.allDay : `${formatHour(lang, p.quiet.hour)} (${p.quiet.score})`);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: cityName, item: `${SITE_URL}${localizePath('/', lang)}` },
        { '@type': 'ListItem', position: 2, name: c.title, item: `${SITE_URL}${localizePath(PATH, lang)}` },
      ],
    },
    ...(faq.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: htmlLang(lang),
            mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]
      : []),
  ];

  const dayPanel = (dow: number) => (
    <section>
      <h3 className="text-base font-bold text-gray-900 dark:text-white">{fill(c.dayHeading, { day: c.dayLong[dow] })}</h3>
      <div className="mt-3 grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {SLOTS.map((_, slot) => {
          const picks = d!.byDay[dow][slot];
          return (
            <div key={slot}>
              <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300">
                {c.slots[slot]} <span className="font-semibold text-gray-500 dark:text-gray-400">{slotHours(lang, slot)}</span>
              </h4>
              {picks.length ? (
                <ol className="mt-1">
                  {picks.map((p) => (
                    <li key={p.id}>
                      <Link href={spotLink(p.id)} className="flex min-h-11 items-center gap-2 border-b border-gray-100 dark:border-gray-800 py-1.5 hover:text-blue-600">
                        <span aria-hidden="true">{byId.get(p.id)!.emoji}</span>
                        <span className="flex-1 min-w-0 text-sm font-semibold text-gray-800 dark:text-gray-100">{nameOf(p.id, lang)}</span>
                        <span className="text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-400">{p.score}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{c.none}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DashboardHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-500 dark:text-gray-400">
          <Link href={localizePath('/', lang)} className="hover:text-blue-600">{cityName}</Link>
          <span className="mx-1.5">›</span>
          <span className="text-gray-700 dark:text-gray-200">{c.link}</span>
        </nav>
        <header>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">{c.title}</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{d ? fill(c.intro, { n: d.places, days: d.days }) : c.unavailable}</p>
        </header>
        {d && (
          <>
            <div className={card}>
              <DayTabs labels={[1, 2, 3, 4, 5, 6, 0].map((i) => c.days[i])} todayLabel={c.today} panels={[1, 2, 3, 4, 5, 6, 0].map(dayPanel)} />
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{c.average} (0–100)</p>
            </div>

            <section className={`${card} space-y-4`}>
              <h2 className={h2}>{c.faqTitle}</h2>
              {faq.map((f) => (
                <div key={f.q}>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">{f.q}</h3>
                  <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{f.a}</p>
                </div>
              ))}
            </section>

            <section className={card}>
              <h2 className={h2}>{c.famousTitle}</h2>
              <table className="mt-3 w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="text-gray-500 dark:text-gray-400">
                    {[c.place, c.weekday, c.weekend, c.busiestCol].map((x) => <th key={x} scope="col" className="py-2 pr-2 font-semibold">{x}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {d.famous.map((f) => {
                    const onWeekend = f.weekend.busy.score >= f.weekday.busy.score;
                    const busy = (onWeekend ? f.weekend : f.weekday).busy;
                    return (
                      <tr key={f.id} className="border-t border-gray-100 dark:border-gray-800 align-top text-gray-700 dark:text-gray-200">
                        <th scope="row" className="py-2.5 pr-2 font-bold">
                          <Link href={spotLink(f.id)} className="text-gray-900 dark:text-white hover:text-blue-600">{nameOf(f.id, lang)}</Link>
                        </th>
                        <td className="py-2.5 pr-2 tabular-nums">{quietCell(f.weekday)}</td>
                        <td className="py-2.5 pr-2 tabular-nums">{quietCell(f.weekend)}</td>
                        <td className="py-2.5 tabular-nums">{onWeekend ? c.weekend : c.weekday} {hoursText(lang, busy.hour, busy.hour + 3)} ({busy.score})</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{c.famousNote}</p>
            </section>

            <AdSlot width="300" height="250" query="Seoul tour" subId="quiet-times" />

            <section className={card}>
              <h2 className={h2}>{c.methodTitle}</h2>
              <ul className="mt-2 list-disc pl-5 space-y-1.5 text-sm text-gray-600 dark:text-gray-300">
                {c.method.map((m) => <li key={m}>{fill(m, { from: d.from, to: d.to })}</li>)}
              </ul>
            </section>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
