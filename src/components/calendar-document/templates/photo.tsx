/**
 * Photo: each month is a full-bleed photograph; its right half turns into a frosted, tinted panel
 * holding the month names, the date grid and the month's occasions. A big stacked year sits on the
 * sharp half. The cover uses the first month's photo with the same panel and a year at a glance.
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
  weekdayInitial,
  weekdayName,
  yearRange,
} from '../doc';
import { MonthOutline } from '../MonthOutline';
import { monthTheme, type MonthTheme } from '../photo-themes';
import { OrgLogo, Second, type CoverProps, type DocContext, type MonthProps, type Template } from '../primitives';
import { WavesStamp } from '../WavesStamp';

/**
 * The month photo under the whole page. Installed photos come with their right half already
 * frosted, so the panel only adds a light tint; without a photo, a gradient stands in and the panel
 * frosts a copy of it.
 */
function Backdrop({
  kind,
  theme,
  lang,
  onPhoto,
  children,
}: {
  kind: 'cover' | 'month';
  theme: MonthTheme;
  lang: Lang;
  onPhoto: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`rzp-page ${theme.photo ? 'has-photo' : ''}`}
      data-logo={kind === 'month' && theme.logo ? '' : undefined}
      data-theme={theme.n}
      data-kind={kind}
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

const ICONS: Record<string, ReactNode> = {
  website: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  x: <path d="M4 4l16 16M20 4L4 20" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1 1 2.1 2.6V16" />
    </>
  ),
};

const asHandle = (v: string) => (v.startsWith('@') || v.includes('/') ? v : `@${v}`);
const asSite = (v: string) => v.replace(/^https?:\/\//i, '').replace(/\/$/, '');

/** The customer's optional contact line, handles first and the site last as in the reference; nothing when empty. */
function Contacts({ ctx }: { ctx: DocContext }) {
  const { design } = ctx;
  const items = [
    { key: 'x', value: design.xHandle.trim() && asHandle(design.xHandle.trim()) },
    { key: 'instagram', value: design.instagram.trim() && asHandle(design.instagram.trim()) },
    { key: 'linkedin', value: design.linkedin.trim() },
    { key: 'website', value: design.website.trim() && asSite(design.website.trim()) },
  ].filter((i) => i.value);
  if (!items.length) return null;
  return (
    <ul className="rzp-contacts" data-contacts dir="ltr">
      {items.map((i) => (
        <li key={i.key} className="rzp-contact" data-contact={i.key}>
          <svg viewBox="0 0 24 24" aria-hidden className="rzp-contact-icon">
            {ICONS[i.key]}
          </svg>
          <span>{i.value}</span>
        </li>
      ))}
    </ul>
  );
}

/** The sharp half: the stacked year at the top and the month's partner logo (if any) at the foot. */
function PhotoSide({ year, logo = null }: { year: number; logo?: MonthTheme['logo'] }) {
  return (
    <>
      <StackedYear year={year} />
      {logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="rzp-partner" src={logo.src} alt={logo.name} style={{ width: `${logo.width}mm` }} />
      )}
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

/** «اليوم الوطني.» — each title closed with one full stop, as in a printed list. */
const sentence = (title: string) => `${title.trim().replace(/[.。]+$/, '')}.`;

/*
 * Room for the occasion list, as in the reference: it starts at 208.5 mm and ends above the contact
 * line. Each entry is estimated in lines (a title column holds ~26 Arabic characters at 11 pt; a
 * title takes at most two lines, a second-language line one), and entries are added while they fit.
 */
const LIST_MM = 65;
const LINE_MM = 5.8;
const LINE2_MM = 4.5;
const GAP_MM = 2.8;
const MORE_MM = 6;
const CHARS_PER_LINE = 26;

/** Entries that fit the list, given each entry's text and whether it carries a second-language line. */
export function fitOccasions(entries: { text: string; second: boolean }[]): number {
  const cost = (e: { text: string; second: boolean }) =>
    Math.min(2, Math.max(1, Math.ceil(e.text.length / CHARS_PER_LINE))) * LINE_MM + (e.second ? LINE2_MM : 0) + GAP_MM;
  const total = entries.reduce((sum, e) => sum + cost(e), 0);
  if (total <= LIST_MM + GAP_MM) return entries.length;
  let used = MORE_MM;
  let n = 0;
  while (n < entries.length && used + cost(entries[n]) <= LIST_MM + GAP_MM) used += cost(entries[n++]);
  return n;
}

/**
 * The month's occasions in the lower part of the panel, one entry per date («26 يناير:» then the
 * titles, wrapped lines hanging under the titles), with a «+N» when the list is full.
 */
function Occasions({ ctx, month }: { ctx: DocContext; month: SnapshotMonth }) {
  const items = monthOccasions(month);
  if (!ctx.design.showDescriptions || !items.length) return null;
  const { main, second } = ctx.langs;
  const groups = new Map<string, SnapshotEvent[]>();
  for (const ev of items) {
    const key = dateLabel(main, ev);
    groups.set(key, [...(groups.get(key) ?? []), ev]);
  }
  const entries = [...groups.entries()].map(([label, evs]) => {
    const titles = evs.map((ev) => sentence(eventTitle(ev, main))).join(' ');
    const titles2 = second
      ? evs
          .map((ev) => eventTitle(ev, second))
          .filter(Boolean)
          .map(sentence)
          .join(' ')
      : '';
    return { label, titles, titles2, count: evs.length };
  });
  const shown = entries.slice(
    0,
    fitOccasions(entries.map((e) => ({ text: e.titles, second: !!e.titles2 && e.titles2 !== e.titles }))),
  );
  const hidden = entries.slice(shown.length).reduce((n, e) => n + e.count, 0);
  return (
    <ol className="rzp-occasions">
      {shown.map((e) => (
        <li key={e.label} className="rzp-occasion">
          <span className="rzp-occasion-date">{e.label}:</span>{' '}
          <span className="rzp-occasion-body">
            <span className="rzp-occasion-text">{e.titles}</span>
            {e.titles2 && e.titles2 !== e.titles && (
              <Second lang={second} className="rzp-occasion2">
                {e.titles2}
              </Second>
            )}
          </span>
        </li>
      ))}
      {hidden > 0 && (
        <li className="rzp-occasions-more">
          +{hidden} {ctx.t('doc.more')}
        </li>
      )}
    </ol>
  );
}

/** The two month names in Thmanyah Serif Display Light, as in the reference calendar. */
function MonthNames({ ctx, year, month0 }: { ctx: DocContext; year: number; month0: number }) {
  const showAr = ctx.langs.main === 'ar';
  return (
    <div className="rzp-names">
      {showAr && (
        <h2 className="rzp-month-ar" lang="ar" dir="rtl">
          <MonthOutline lang="ar" month0={month0} name={monthName('ar', year, month0)} />
        </h2>
      )}
      <p className="rzp-month-en" lang="en" dir="ltr">
        <MonthOutline lang="en" month0={month0} name={monthName('en', year, month0)} />
      </p>
    </div>
  );
}

function Month({ ctx, month }: MonthProps) {
  const { design, langs } = ctx;
  const theme = monthTheme(month.month0);
  const dows = weekDows(design.weekStart);
  const weeks = gridDays(month);
  return (
    <Backdrop
      kind="month"
      theme={theme}
      lang={ctx.langs.main}
      onPhoto={<PhotoSide year={month.year} logo={theme.logo} />}
    >
      <Brand ctx={ctx} />
      <MonthNames ctx={ctx} year={month.year} month0={month.month0} />
      {design.showHijri && langs.main === 'ar' && (
        <p className="rzp-hijri">{hijriRange(langs.main, month.year, month.month0)}</p>
      )}
      {/* As in the reference: the week reads left to right under English day names. */}
      <div className="rzp-dows" dir="ltr">
        {dows.map((dow) => (
          <span key={dow} className="rzp-dow">
            {weekdayName('en', dow, 'short')}
            <Second lang={langs.second ? 'ar' : null}>{langs.second && weekdayName('ar', dow, 'short')}</Second>
          </span>
        ))}
      </div>
      <div className="rzp-grid" dir="ltr" style={{ '--weeks': weeks.length } as CSSProperties}>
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
      <Contacts ctx={ctx} />
    </Backdrop>
  );
}

function MiniMonth({ ctx, month }: { ctx: DocContext; month: SnapshotMonth }) {
  const { design, langs } = ctx;
  const dows = weekDows(design.weekStart);
  return (
    <div className="rzp-mini">
      <div className="rzp-mini-name">{monthName(langs.main, month.year, month.month0)}</div>
      <div className="rzp-mini-grid">
        {dows.map((dow) => (
          <span key={`h${dow}`} className="rzp-mini-dow">
            {weekdayInitial(langs.main, dow)}
          </span>
        ))}
        {month.weeks.flat().map((iso, i) => {
          if (!iso) return <span key={i} />;
          const evs = month.events[iso] ?? [];
          const national = evs.find((e) => e.kind === 'national');
          return (
            <span
              key={iso}
              className={`rzp-mini-day ${evs.length ? 'has-occasion' : ''} ${national ? 'is-national' : ''}`}
              style={national ? ({ '--mark': ctx.colorOf(national) } as CSSProperties) : undefined}
            >
              {Number(iso.slice(8))}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Cover({ ctx }: CoverProps) {
  const { design, langs, snap } = ctx;
  const first = snap.months[0];
  return (
    <Backdrop
      kind="cover"
      theme={monthTheme(first.month0)}
      lang={ctx.langs.main}
      onPhoto={<PhotoSide year={first.year} />}
    >
      <Brand ctx={ctx} />
      <div className="rzp-cover-text">
        {ctx.logo && ctx.org && <p className="rzp-cover-org">{ctx.org}</p>}
        {ctx.org2 && (
          <Second lang={langs.second} className="rzp-cover-org2">
            {ctx.org2}
          </Second>
        )}
        <h1 className="rzp-cover-title">{ctx.title}</h1>
        {design.subtitle && <p className="rzp-cover-subtitle">{design.subtitle}</p>}
        <p className="rzp-cover-range">{yearRange(langs.main, snap)}</p>
        {langs.second && (
          <Second lang={langs.second} className="rzp-cover-range2">
            {yearRange(langs.second, snap)}
          </Second>
        )}
      </div>
      <div className="rzp-glance">
        {snap.months.map((m) => (
          <MiniMonth key={`${m.year}-${m.month0}`} ctx={ctx} month={m} />
        ))}
      </div>
      <Contacts ctx={ctx} />
    </Backdrop>
  );
}

export const photo: Template = { labelAr: 'صور', labelEn: 'Photo', Cover, Month };
