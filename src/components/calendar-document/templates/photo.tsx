/**
 * Photo: each month is a full-bleed photograph; its right half turns into a frosted, tinted panel
 * holding the month names, the date grid and the month's occasions. A big stacked year sits on the
 * sharp half. The cover is the «الحي يحييك» artwork: the year woven with a silver ribbon on plum cloth.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { Lang } from '@/i18n/core';
import type { SnapshotEvent, SnapshotMonth } from '@/lib/snapshot-core';
import {
  dayOf,
  eventTitle,
  gridDays,
  hijriRange,
  monthName,
  monthOccasions,
  weekDows,
  weekdayName,
  yearRange,
} from '../doc';
import { MonthOutline } from '../MonthOutline';
import { monthTheme, photoSrc, type MonthTheme } from '../photo-themes';
import { OrgLogo, Second, type CoverProps, type DocContext, type MonthProps, type Template } from '../primitives';
import { WavesAccounts, WavesStamp } from '../WavesStamp';

/**
 * The month photo under the whole page. Installed photos come with their right half already
 * frosted, so the panel only adds a light tint; without a photo, a gradient stands in and the panel
 * frosts a copy of it.
 */
function Backdrop({
  theme,
  lang,
  onPhoto,
  children,
}: {
  theme: MonthTheme;
  lang: Lang;
  onPhoto: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`rzp-page ${theme.photo ? 'has-photo' : ''}`}
      data-logo={theme.logo ? '' : undefined}
      data-theme={theme.n}
      data-kind="month"
      style={
        {
          '--tint': theme.tint,
          '--sky': theme.sky,
          '--shade-top': `${theme.shade[0]}%`,
          '--shade-bottom': `${theme.shade[1]}%`,
        } as CSSProperties
      }
    >
      {theme.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="rzp-photo" src={theme.photo} alt="" />
      ) : (
        <div className="rzp-photo is-fallback" />
      )}
      <div className="rzp-side">{onPhoto}</div>
      <div className="rzp-panel">
        <div className="rzp-frost" aria-hidden>
          {!theme.photo && <div className="rzp-frost-img is-fallback" />}
        </div>
        <div className="rzp-panel-body">
          {children}
          <div className="rzp-stamp">
            <WavesStamp lang={lang} onPhoto />
          </div>
        </div>
      </div>
    </div>
  );
}

/** «20» over «27»: the year as two stacked pairs on the photo. */
function StackedYear({ year }: { year: number }) {
  const y = String(year);
  return (
    <div className="rzp-year" dir="ltr" aria-label={y}>
      <span>{y.slice(0, 2)}</span>
      <span>{y.slice(2)}</span>
    </div>
  );
}

function Brand({ ctx }: { ctx: DocContext }) {
  if (ctx.logo)
    return (
      <div className="rzp-brand">
        <OrgLogo ctx={ctx} className="rzp-logo" />
      </div>
    );
  if (ctx.org)
    return (
      <div className="rzp-brand">
        <span className="rzp-org">{ctx.org}</span>
      </div>
    );
  return <div className="rzp-brand" />;
}

/** The sharp half: the stacked year at the top; the month's partner logo (if any) over Waves' accounts at the foot. */
function PhotoSide({ year, logo = null }: { year: number; logo?: MonthTheme['logo'] }) {
  return (
    <>
      <StackedYear year={year} />
      {logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="rzp-partner" src={logo.src} alt={logo.name} style={{ width: `${logo.width}mm` }} />
      )}
      <div className="rzp-accounts">
        <WavesAccounts />
      </div>
    </>
  );
}

/** «23 سبتمبر», «10–12 مارس» or «30 مارس – 2 أبريل». */
function dateLabel(l: Lang, ev: SnapshotEvent): string {
  const [ys, ms] = ev.start.split('-').map(Number);
  const [ye, me] = ev.end.split('-').map(Number);
  const m1 = monthName(l, ys, ms - 1);
  if (ev.start === ev.end) return `${dayOf(ev.start)} ${m1}`;
  if (ys === ye && ms === me) return `${dayOf(ev.start)}–${dayOf(ev.end)} ${m1}`;
  return `${dayOf(ev.start)} ${m1} – ${dayOf(ev.end)} ${monthName(l, ye, me - 1)}`;
}

/** The days alone, under a heading that names the month: «23», «10–12» or, into another month, «30/3–2/4». */
function dayLabel(ev: SnapshotEvent): string {
  if (ev.start === ev.end) return `${dayOf(ev.start)}`;
  const month = (iso: string) => Number(iso.slice(5, 7));
  const other = month(ev.start) !== month(ev.end);
  return [ev.start, ev.end].map((iso) => dayOf(iso) + (other ? `/${month(iso)}` : '')).join('–');
}

/** «اليوم الوطني.» — each title closed with one full stop, as in a printed list. */
const bare = (title: string) => title.trim().replace(/[.。]+$/, '');
const sentence = (title: string) => `${bare(title)}.`;

/*
 * Room for the occasion list, as in the reference: it starts at 206 mm and ends above the stamp. Every occasion
 * of the month is printed: a busy month takes the first of these settings that holds its whole list, from the
 * reference's 11 pt down. Sizes in mm unless named otherwise; `side` is the margin inside the 105 mm panel.
 */
const LIST_MM = 66;
const PANEL_MM = 105;
const PT_MM = 0.3528;
const DATE_GAP_MM = 1.4;
type ListStyle = { pt: number; side: number; gap: number; leading: number };
const LIST_STYLES: ListStyle[] = [
  { pt: 11, side: 19, gap: 2.8, leading: 1.5 },
  { pt: 10.2, side: 16, gap: 2.4, leading: 1.46 },
  { pt: 9.5, side: 13, gap: 2, leading: 1.43 },
  { pt: 8.8, side: 11.25, gap: 1.7, leading: 1.4 },
  { pt: 8.2, side: 11.25, gap: 1.4, leading: 1.38 },
  { pt: 7.7, side: 11.25, gap: 1.1, leading: 1.36 },
  { pt: 7.2, side: 11.25, gap: 0.8, leading: 1.34 },
  { pt: 6.8, side: 11.25, gap: 0.6, leading: 1.32 },
  { pt: 6.4, side: 11.25, gap: 0.5, leading: 1.3 },
  { pt: 6, side: 11.25, gap: 0.4, leading: 1.26 },
];
/** The bilingual list's settings: each title has half the panel, so its sizes start lower. */
const PAIR_STYLES: ListStyle[] = [
  { pt: 8.6, side: 11.25, gap: 3, leading: 1.34 },
  { pt: 8.2, side: 11.25, gap: 2.4, leading: 1.33 },
  { pt: 7.7, side: 11.25, gap: 1.9, leading: 1.31 },
  { pt: 7.2, side: 11.25, gap: 1.4, leading: 1.29 },
  { pt: 6.8, side: 10, gap: 1.1, leading: 1.27 },
  { pt: 6.4, side: 9, gap: 0.7, leading: 1.25 },
  { pt: 6, side: 9, gap: 0.5, leading: 1.23 },
];
const PAIR_GAP_MM = 3;
/** Average advance of a letter, in ems, a little over the library's median title as measured in the font. */
const EM = { ar: 0.39, en: 0.475 };
const DIGIT_EM = 0.6;

type ListEntry = { label: string; text: string };
type Pair = { label: string; ar: string; en: string };

/**
 * Lines a text takes. One estimated to all but fill the line is counted as wrapping, since titles vary in width;
 * one that wraps loses about half a word at the end of each line.
 */
const linesOf = (text: number, width: number, em: number) =>
  text <= width * 0.95 ? 1 : Math.max(2, Math.ceil(text / (width - 1.5 * em)));

/**
 * The setting that prints the whole list, and how many entries it holds. Only a month that overflows even the
 * smallest one (dozens of occasions, or many very long titles of the customer's own) is cut, with a «+N» line.
 */
function fit<T>(entries: T[], styles: ListStyle[], linesIn: (e: T, s: ListStyle) => number) {
  const height = (list: T[], s: ListStyle) =>
    list.reduce((sum, e) => sum + linesIn(e, s) * s.pt * PT_MM * s.leading, 0) + Math.max(0, list.length - 1) * s.gap;
  const style = styles.find((s) => height(entries, s) <= LIST_MM);
  if (style) return { style, shown: entries.length };
  const last = styles[styles.length - 1];
  const room = LIST_MM - last.gap - last.pt * PT_MM * last.leading;
  let shown = 0;
  while (shown < entries.length && height(entries.slice(0, shown + 1), last) <= room) shown++;
  return { style: last, shown };
}

export const fitOccasions = (entries: ListEntry[], main: Lang) =>
  fit(entries, LIST_STYLES, (e, s) => {
    const em = s.pt * PT_MM;
    const width = PANEL_MM - 2 * s.side - e.label.length * EM[main] * em - DATE_GAP_MM;
    return linesOf(e.text.length * EM[main] * em, width, em);
  });

export function fitPairs(pairs: Pair[]) {
  const digits = Math.max(...pairs.map((p) => p.label.length));
  return fit(pairs, PAIR_STYLES, (p, s) => {
    const em = s.pt * PT_MM;
    const width = (PANEL_MM - 2 * s.side - digits * DIGIT_EM * em) / 2 - PAIR_GAP_MM;
    return Math.max(linesOf(p.ar.length * EM.ar * em, width, em), linesOf(p.en.length * EM.en * em, width, em));
  });
}

const listStyle = (s: ListStyle) =>
  ({
    '--list-size': `${s.pt}pt`,
    '--list-side': `${s.side}mm`,
    '--list-gap': `${s.gap}mm`,
    '--list-leading': s.leading,
  }) as CSSProperties;

function More({ ctx, n }: { ctx: DocContext; n: number }) {
  if (!n) return null;
  return (
    <li className="rzp-occasions-more">
      +{n} {ctx.t('doc.more')}
    </li>
  );
}

/**
 * The month's occasions in the lower part of the panel, one entry per date («26 يناير:» then the
 * titles, wrapped lines hanging under the titles).
 */
function Occasions({ ctx, month }: { ctx: DocContext; month: SnapshotMonth }) {
  const items = monthOccasions(month);
  if (!ctx.design.showDescriptions || !items.length) return null;
  if (ctx.langs.second) return <PairedOccasions ctx={ctx} items={items} />;
  const { main } = ctx.langs;
  const groups = new Map<string, SnapshotEvent[]>();
  for (const ev of items) {
    const key = dateLabel(main, ev);
    groups.set(key, [...(groups.get(key) ?? []), ev]);
  }
  const entries = [...groups.entries()].map(([label, evs]) => ({
    label: `${label}:`,
    text: evs.map((ev) => sentence(eventTitle(ev, main))).join(' '),
    count: evs.length,
  }));
  const { style, shown } = fitOccasions(entries, main);
  return (
    <ol className="rzp-occasions" style={listStyle(style)}>
      {entries.slice(0, shown).map((e) => (
        <li key={e.label} className="rzp-occasion">
          <span className="rzp-occasion-date">{e.label}</span> <span className="rzp-occasion-body">{e.text}</span>
        </li>
      ))}
      <More ctx={ctx} n={entries.slice(shown).reduce((n, e) => n + e.count, 0)} />
    </ol>
  );
}

/**
 * The bilingual list: the dates down the middle, the English titles from the left edge and the Arabic from the
 * right, so each language keeps one straight edge. Occasions that share a date share its number.
 */
function PairedOccasions({ ctx, items }: { ctx: DocContext; items: SnapshotEvent[] }) {
  const pairs = items.map((ev) => ({
    id: `${ev.id}|${ev.start}`,
    label: dayLabel(ev),
    ar: bare(eventTitle(ev, 'ar')),
    en: bare(eventTitle(ev, 'en')),
  }));
  const { style, shown } = fitPairs(pairs);
  return (
    <ol className="rzp-occasions rzp-pairs" dir="ltr" style={listStyle(style)}>
      {pairs.slice(0, shown).map((p, i) => {
        const again = p.label === pairs[i - 1]?.label;
        return (
          <li key={p.id} className="rzp-occasion rzp-pair" data-again={again || undefined}>
            <span className="rzp-occasion-body" lang="en">
              {p.en !== p.ar && p.en}
            </span>
            <span className="rzp-occasion-date">{!again && p.label}</span>
            <span className="rzp-occasion-body" lang="ar" dir="rtl">
              {p.ar}
            </span>
          </li>
        );
      })}
      <More ctx={ctx} n={pairs.length - shown} />
    </ol>
  );
}

/**
 * The month's name in Thmanyah Serif Display Light: in the calendar's own language, or the two names one
 * under the other when it is bilingual, as in the reference.
 */
function MonthNames({ ctx, year, month0 }: { ctx: DocContext; year: number; month0: number }) {
  const showAr = ctx.langs.main === 'ar';
  const showEn = !showAr || ctx.langs.second === 'en';
  return (
    <div className="rzp-names">
      {showAr && (
        <h2 className="rzp-month-ar" lang="ar" dir="rtl">
          <MonthOutline lang="ar" month0={month0} name={monthName('ar', year, month0)} />
        </h2>
      )}
      {showEn && (
        <p className="rzp-month-en" lang="en" dir="ltr">
          <MonthOutline lang="en" month0={month0} name={monthName('en', year, month0)} />
        </p>
      )}
    </div>
  );
}

function Month({ ctx, month }: MonthProps) {
  const { design, langs } = ctx;
  const theme = monthTheme(month.month0, ctx.art);
  const dows = weekDows(design.weekStart);
  const weeks = gridDays(month);
  const dowLang: Lang = langs.main === 'ar' && !langs.second ? 'ar' : 'en';
  const weekDir = dowLang === 'ar' ? 'rtl' : 'ltr';
  return (
    <Backdrop theme={theme} lang={ctx.langs.main} onPhoto={<PhotoSide year={month.year} logo={theme.logo} />}>
      <Brand ctx={ctx} />
      <MonthNames ctx={ctx} year={month.year} month0={month.month0} />
      {design.showHijri && langs.main === 'ar' && (
        <p className="rzp-hijri">{hijriRange(langs.main, month.year, month.month0)}</p>
      )}
      {/* An Arabic calendar reads right to left under Arabic day names; the bilingual one is the reference's. */}
      <div className="rzp-dows" dir={weekDir} data-lang={dowLang}>
        {dows.map((dow) => (
          <span key={dow} className="rzp-dow">
            {weekdayName(dowLang, dow, 'short')}
            <Second lang={langs.second ? 'ar' : null}>{langs.second && weekdayName('ar', dow, 'short')}</Second>
          </span>
        ))}
      </div>
      <div className="rzp-grid" dir={weekDir} style={{ '--weeks': weeks.length } as CSSProperties}>
        {weeks.flat().map(({ iso, inMonth }) => {
          const day = Number(iso.slice(8));
          if (!inMonth)
            return (
              <span key={iso} className="rzp-day is-outside" aria-hidden>
                <span className="rzp-num">{day}</span>
              </span>
            );
          const evs = month.events[iso] ?? [];
          const national = evs.find((e) => e.kind === 'national');
          const estimated = evs.length > 0 && evs.every((e) => e.status === 'estimated');
          const cls = [
            'rzp-day',
            evs.length && 'has-occasion',
            national && 'is-national',
            estimated && 'is-estimated',
          ].filter(Boolean);
          return (
            <span
              key={iso}
              className={cls.join(' ')}
              data-date={iso}
              style={national ? ({ '--mark': ctx.colorOf(national) } as CSSProperties) : undefined}
            >
              <span className="rzp-num">{day}</span>
            </span>
          );
        })}
      </div>
      <Occasions ctx={ctx} month={month} />
    </Backdrop>
  );
}

/** The year the supplied cover artwork is drawn for. */
const ARTWORK_YEAR = 2027;

/**
 * The cover, as designed: the artwork full bleed, the calligraphy drawn over it, the customer's logo (or name) above the year, and their
 * own title under the calligraphy. A calendar of another year keeps the same cloth, ribbon and calligraphy
 * with its own year set over them.
 */
function Cover({ ctx }: CoverProps) {
  const { design, langs, snap } = ctx;
  const first = snap.months[0];
  const drawn = first.year === ARTWORK_YEAR;
  // The artwork says the year, so the default title would repeat it, and a January–December range too.
  const title = design.title.trim();
  const wholeYear = first.month0 === 0;
  return (
    <div className="rzp-page rzp-cover" data-kind="cover" data-artwork={drawn ? ARTWORK_YEAR : 'blank'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="rzp-photo"
        src={photoSrc(ctx.art, drawn ? `cover-${ARTWORK_YEAR}` : 'cover-blank')}
        alt={drawn ? String(ARTWORK_YEAR) : ''}
      />
      {!drawn && (
        <div className="rzp-cover-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="rzp-cover-ribbon" src="/hero/ribbon.webp" alt="" />
          <p className="rzp-cover-year" dir="ltr">
            {first.year}
          </p>
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="rzp-cover-greeting"
        src={ctx.art === 'light' ? '/hero/alhay-yuhayik.png' : '/brand/alhay-yuhayik.svg'}
        alt=""
      />
      <div className="rzp-cover-brand">
        {ctx.logo && <OrgLogo ctx={ctx} className="rzp-cover-logo" />}
        {ctx.org && <p className={ctx.logo ? 'rzp-cover-org' : 'rzp-cover-org is-lead'}>{ctx.org}</p>}
        {ctx.org2 && (
          <Second lang={langs.second} className="rzp-cover-org2">
            {ctx.org2}
          </Second>
        )}
      </div>
      <div className="rzp-cover-text">
        {title && <h1 className="rzp-cover-title">{title}</h1>}
        {design.subtitle && <p className="rzp-cover-subtitle">{design.subtitle}</p>}
        {!wholeYear && (
          <p className="rzp-cover-range">
            {yearRange(langs.main, snap)}
            {langs.second && <Second lang={langs.second}>{yearRange(langs.second, snap)}</Second>}
          </p>
        )}
      </div>
      <div className="rzp-accounts">
        <WavesAccounts />
      </div>
      <div className="rzp-stamp">
        <WavesStamp lang={langs.main} onPhoto />
      </div>
    </div>
  );
}

export const photo: Template = { labelAr: 'صور', labelEn: 'Photo', Cover, Month };
