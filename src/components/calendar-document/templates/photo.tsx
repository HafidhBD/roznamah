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
import { monthTheme, type MonthTheme } from '../photo-themes';
import { OrgLogo, Second, type CoverProps, type DocContext, type MonthProps, type Template } from '../primitives';
import { WavesStamp } from '../WavesStamp';

/**
 * The month photo under the whole page. Installed photos come with their right half already
 * frosted, so the panel only adds a light tint; without a photo, a gradient stands in and the panel
 * frosts a copy of it.
 */
function Backdrop({ theme, onPhoto, children }: { theme: MonthTheme; onPhoto: ReactNode; children: ReactNode }) {
  return (
    <div
      className={`rzp-page ${theme.photo ? 'has-photo' : ''}`}
      data-theme={theme.n}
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
        <div className="rzp-panel-body">{children}</div>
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

/** The customer's optional contact line; nothing at all when every field is empty. */
function Contacts({ ctx }: { ctx: DocContext }) {
  const { design } = ctx;
  const items = [
    { key: 'website', value: design.website.trim() && asSite(design.website.trim()) },
    { key: 'x', value: design.xHandle.trim() && asHandle(design.xHandle.trim()) },
    { key: 'instagram', value: design.instagram.trim() && asHandle(design.instagram.trim()) },
    { key: 'linkedin', value: design.linkedin.trim() },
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

/** The sharp half: the stacked year at the top, the Waves stamp at the foot. */
function PhotoSide({ ctx, year }: { ctx: DocContext; year: number }) {
  return (
    <>
      <StackedYear year={year} />
      <div className="rzp-stamp">
        <WavesStamp lang={ctx.langs.main} />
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

/** «اليوم الوطني.» — each title closed with one full stop, as in a printed list. */
const sentence = (title: string) => `${title.trim().replace(/[.。]+$/, '')}.`;

/**
 * The month's occasions under the grid, one line per date («26 يناير: A. B.»), capped by the room
 * the grid leaves (fewer weeks, more lines; a second language takes a line per date) with a «+N».
 */
function Occasions({ ctx, month, weeks }: { ctx: DocContext; month: SnapshotMonth; weeks: number }) {
  const items = monthOccasions(month);
  if (!ctx.design.showDescriptions || !items.length) return null;
  const { main, second } = ctx.langs;
  const groups = new Map<string, SnapshotEvent[]>();
  for (const ev of items) {
    const key = dateLabel(main, ev);
    groups.set(key, [...(groups.get(key) ?? []), ev]);
  }
  const all = [...groups.entries()];
  const cap = (second ? 13 : 16) - weeks;
  const shown = all.length > cap ? all.slice(0, cap - 1) : all;
  const hidden = all.slice(shown.length).reduce((n, [, evs]) => n + evs.length, 0);
  return (
    <ol className="rzp-occasions">
      {shown.map(([label, evs]) => {
        const titles2 = second ? evs.map((ev) => eventTitle(ev, second)).filter(Boolean) : [];
        return (
          <li key={label} className="rzp-occasion">
            <span className="rzp-occasion-text">
              {label}: {evs.map((ev) => sentence(eventTitle(ev, main))).join(' ')}
            </span>
            {titles2.length > 0 && (
              <Second lang={second} className="rzp-occasion2">
                {titles2.map(sentence).join(' ')}
              </Second>
            )}
          </li>
        );
      })}
      {hidden > 0 && (
        <li className="rzp-occasions-more">
          +{hidden} {ctx.t('doc.more')}
        </li>
      )}
    </ol>
  );
}

/** The two month names: Arabic in Naskh, English in a Didone, as in the printed photo calendar. */
function MonthNames({ ctx, year, month0 }: { ctx: DocContext; year: number; month0: number }) {
  const showAr = ctx.langs.main === 'ar';
  return (
    <div className="rzp-names">
      {showAr && (
        <h2 className="rzp-month-ar" lang="ar" dir="rtl">
          {monthName('ar', year, month0)}
        </h2>
      )}
      <p className="rzp-month-en" lang="en" dir="ltr">
        {monthName('en', year, month0)}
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
    <Backdrop theme={theme} onPhoto={<PhotoSide ctx={ctx} year={month.year} />}>
      <Brand ctx={ctx} />
      <MonthNames ctx={ctx} year={month.year} month0={month.month0} />
      {design.showHijri && langs.main === 'ar' && (
        <p className="rzp-hijri">{hijriRange(langs.main, month.year, month.month0)}</p>
      )}
      <div className="rzp-dows">
        {dows.map((dow) => (
          <span key={dow} className="rzp-dow">
            {weekdayName(langs.main, dow, 'short')}
            <Second lang={langs.second}>{langs.second && weekdayName(langs.second, dow, 'short')}</Second>
          </span>
        ))}
      </div>
      <div className="rzp-grid" style={{ '--weeks': weeks.length } as CSSProperties}>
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
      <Occasions ctx={ctx} month={month} weeks={weeks.length} />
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
    <Backdrop theme={monthTheme(first.month0)} onPhoto={<PhotoSide ctx={ctx} year={first.year} />}>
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
