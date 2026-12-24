import { Lang } from '@/types';
import type { MeasuredCrowd, Pattern } from '@/lib/measuredCrowd';

// Sentences built from the measured records (src/lib/measuredCrowd.ts) for the summary, the FAQ, the
// "at a glance" text and the search description. Every number comes from the records, never from the estimate.

type FormatHour = (hour: number) => string;

interface Copy {
  /** Short "quiet time" value. */
  both: string;
  bothFlat: string;
  split: string;
  slot: string;
  slotFlat: string;
  /** Full answer: which hours are compared, then weekdays and weekends. */
  answer: string;
  weekday: string;
  weekend: string;
  line: string;
  flat: string;
  about: string;
  wait: string;
  metaDesc: string;
}

const COPY: Record<Lang, Copy> = {
  ko: {
    both: '평일·주말 모두 {h}대', bothFlat: '시간대별 차이가 거의 없어요', split: '평일 {a} · 주말 {b}', slot: '{h}대', slotFlat: '종일 비슷',
    answer: '{days}일 동안 직접 기록한 평균으로 {range}를 비교하면, {weekday} {weekend} 점수는 0~100이고 높을수록 붐벼요.',
    weekday: '평일은 {line}', weekend: '주말은 {line}',
    line: '{quiet}대가 가장 덜 붐비고(평균 {q}), {busy}에 가장 붐벼요(평균 {b}).',
    flat: '시간대별 차이가 거의 없어요(평균 {q}~{b}).',
    about: '{name}은(는) {area}에 있어요. {answer} {tip}근처에는 {nearby}이(가) 있어 함께 둘러보기 좋아요.',
    wait: '대기시간은 지금 혼잡도에 따라 달라져요. 이 페이지 맨 위에서 현재 추정치(참고값)를 볼 수 있어요.',
    metaDesc: '{name} 지금 사람 많을까? {days}일 실측 기록으로 본 한산한 시간: {quiet}. 요일·시간별 실제 혼잡도 표도 확인하세요.',
  },
  en: {
    both: 'Around {h}, weekdays and weekends', bothFlat: 'About the same all day', split: 'Weekdays: {a} · Weekends: {b}', slot: 'around {h}', slotFlat: 'about the same all day',
    answer: 'Based on the average of {days} days we recorded, comparing the hours {range}: {weekday} {weekend} Scores run from 0 to 100, and higher means busier.',
    weekday: 'on weekdays it is {line}', weekend: 'On weekends it is {line}',
    line: 'least crowded in the {quiet} hour (average {q}) and busiest {busy} (average {b}).',
    flat: 'about the same at every hour (average {q}-{b}).',
    about: '{name} is in {area}. {answer} {tip}Nearby you can also visit {nearby}.',
    wait: 'It depends on the crowd level; the estimate for right now is at the top of this page.',
    metaDesc: 'Is {name} crowded right now? Quiet times from {days} days of our own records: {quiet}. See the measured crowd table by weekday and hour.',
  },
  ja: {
    both: '平日・週末とも{h}台', bothFlat: '時間帯による差はほとんどありません', split: '平日 {a}・週末 {b}', slot: '{h}台', slotFlat: '終日ほぼ同じ',
    answer: '{days}日間の実測平均で{range}を比べると、{weekday}{weekend}スコアは0〜100で、高いほど混雑しています。',
    weekday: '平日は{line}', weekend: '週末は{line}',
    line: '{quiet}台が最も空いていて（平均{q}）、{busy}が最も混みます（平均{b}）。',
    flat: '時間帯による差がほとんどありません（平均{q}〜{b}）。',
    about: '{name}は{area}にあります。{answer}{tip}近くには{nearby}もあり、一緒に回るのにおすすめです。',
    wait: '混雑度によって変わります。今の目安はこのページの一番上で確認できます。',
    metaDesc: '{name}は今混んでいる？{days}日間の実測で見る空いている時間：{quiet}。曜日・時間別の実測混雑表もチェック。',
  },
  'zh-cn': {
    both: '工作日和周末都是{h}时段', bothFlat: '各时段几乎没有差别', split: '工作日{a} · 周末{b}', slot: '{h}时段', slotFlat: '全天差不多',
    answer: '按我们记录的{days}天平均值比较{range}：{weekday}{weekend}分数为0~100，越高越拥挤。',
    weekday: '工作日{line}', weekend: '周末{line}',
    line: '{quiet}时段人最少（平均{q}），{busy}最拥挤（平均{b}）。',
    flat: '各时段几乎没有差别（平均{q}~{b}）。',
    about: '{name}位于{area}。{answer}{tip}附近还有{nearby}，适合顺路一起游览。',
    wait: '取决于当前拥挤度，本页顶部可查看现在的估算值。',
    metaDesc: '{name}现在人多吗？根据{days}天实测记录，人少的时段：{quiet}。还可查看各星期、各时段的实测拥挤度表。',
  },
  'zh-tw': {
    both: '平日和週末都是{h}時段', bothFlat: '各時段幾乎沒有差別', split: '平日{a} · 週末{b}', slot: '{h}時段', slotFlat: '全天差不多',
    answer: '依我們記錄的{days}天平均值比較{range}：{weekday}{weekend}分數為0~100，越高越擁擠。',
    weekday: '平日{line}', weekend: '週末{line}',
    line: '{quiet}時段人最少（平均{q}），{busy}最擁擠（平均{b}）。',
    flat: '各時段幾乎沒有差別（平均{q}~{b}）。',
    about: '{name}位於{area}。{answer}{tip}附近還有{nearby}，適合順路一起遊覽。',
    wait: '取決於目前擁擠度，本頁頂部可查看現在的估算值。',
    metaDesc: '{name}現在人多嗎？根據{days}天實測紀錄，人少的時段：{quiet}。還可查看各星期、各時段的實測擁擠度表。',
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

/** Less than this between the quietest hour and the busiest hours is not worth advice. */
const FLAT_BELOW = 4;
export const isFlat = (p: Pattern) => p.busy.score - p.quiet.score < FLAT_BELOW;

/** "9시대가 가장 덜 붐비고(평균 24), …" for weekdays or weekends. */
export function patternLine(lang: Lang, p: Pattern, formatHour: FormatHour): string {
  const c = COPY[lang];
  if (isFlat(p)) {
    // A three-hour average can round below the quietest hour's score: keep the range in order.
    const [q, b] = [p.quiet.score, p.busy.score].sort((x, y) => x - y);
    return fill(q === b ? c.flat.replace(/\{q\}.\{b\}/, '{q}') : c.flat, { q, b });
  }
  return fill(c.line, { quiet: formatHour(p.quiet.hour), q: p.quiet.score, busy: `${formatHour(p.busy.hour)}–${formatHour(p.busy.hour + 3)}`, b: p.busy.score });
}

/** Short quiet time, e.g. "평일 9시대 · 주말 10시대". */
export function quietText(lang: Lang, m: Pick<MeasuredCrowd, 'weekday' | 'weekend'>, formatHour: FormatHour): string {
  const c = COPY[lang];
  const slot = (p: Pattern) => (isFlat(p) ? c.slotFlat : fill(c.slot, { h: formatHour(p.quiet.hour) }));
  if (isFlat(m.weekday) && isFlat(m.weekend)) return c.bothFlat;
  if (!isFlat(m.weekday) && !isFlat(m.weekend) && m.weekday.quiet.hour === m.weekend.quiet.hour) return fill(c.both, { h: formatHour(m.weekday.quiet.hour) });
  return fill(c.split, { a: slot(m.weekday), b: slot(m.weekend) });
}

/** Full answer to "when is it least crowded?". */
export function crowdAnswer(lang: Lang, m: MeasuredCrowd, advice: number[], formatHour: FormatHour): string {
  const c = COPY[lang];
  return fill(c.answer, {
    days: m.days,
    range: `${formatHour(advice[0])}–${formatHour(advice[advice.length - 1] + 1)}`,
    weekday: fill(c.weekday, { line: patternLine(lang, m.weekday, formatHour) }),
    weekend: fill(c.weekend, { line: patternLine(lang, m.weekend, formatHour) }),
  });
}

export const measuredAbout = (lang: Lang, v: { name: string; area: string; answer: string; tip: string; nearby: string }) => fill(COPY[lang].about, v);
export const measuredWait = (lang: Lang) => COPY[lang].wait;
export const measuredMetaDesc = (lang: Lang, v: { name: string; days: number; quiet: string }) => fill(COPY[lang].metaDesc, v);
