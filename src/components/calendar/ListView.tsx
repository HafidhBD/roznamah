'use client';

import { Badge, Button, focusRing, cx } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang } from '@/i18n/core';
import { monthLabel, parseIso, shortDate, type CalendarItem } from './util';
import { DualDate, KindDot } from '@/components/site/DualDate';
import { dualDay, hijriRange } from '@/components/site/year';

type Props = {
  lang: Lang;
  items: CalendarItem[];
  isBusy: (rowId: string) => boolean;
  onRemove: (rowId: string) => void;
  onSelect: (iso: string) => void;
};

export function ListView({ lang, items, isBusy, onRemove, onSelect }: Props) {
  const groups = new Map<string, CalendarItem[]>();
  for (const it of items) {
    const key = it.occ.start.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), it]);
  }

  return (
    <div className="flex flex-col gap-10" data-testid="list-view">
      {[...groups.entries()].map(([key, rows]) => (
        <section key={key} data-testid="list-month" aria-labelledby={`lm-${key}`}>
          <h3
            id={`lm-${key}`}
            className="mb-3 flex scroll-mt-24 flex-wrap items-baseline gap-x-3 gap-y-0.5 font-display text-xl font-semibold text-ink"
          >
            <span>{monthLabel(lang, Number(key.slice(0, 4)), Number(key.slice(5)) - 1)}</span>
            <span className="font-sans text-sm font-normal text-muted">
              {hijriRange(Number(key.slice(0, 4)), Number(key.slice(5)) - 1, lang)}
            </span>
            <span className="tabular rounded-full bg-lav px-2.5 py-0.5 font-sans text-[13px] font-semibold text-brand">
              {rows.length}
            </span>
          </h3>
          <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {rows.map((it) => {
              const range = it.occ.end !== it.occ.start;
              const estimated = it.occ.status === 'estimated';
              return (
                <li
                  key={`${it.event.id}-${it.occ.start}`}
                  data-testid="list-item"
                  className="flex items-center gap-3 p-3 ps-4"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(it.occ.start)}
                    className={cx('-m-1 flex min-w-0 flex-1 items-center gap-4 rounded-xl p-1 text-start', focusRing)}
                  >
                    <span className="rounded-xl bg-lav px-1 py-2">
                      <DualDate {...dualDay(it.occ.start)} size="lg" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="flex min-w-0 items-center gap-2">
                        <KindDot color={it.event.color} estimated={estimated} />
                        <span className="min-w-0 font-semibold break-words text-ink">{it.event.title}</span>
                      </span>
                      <span className="flex flex-col gap-1 text-[13px] text-muted">
                        <span className="flex flex-wrap items-center gap-2">
                          <span>
                            {shortDate(lang, it.occ.start)}
                            {range ? ` – ${shortDate(lang, it.occ.end)}` : ''}
                          </span>
                          {estimated && <Badge tone="warning">{t(lang, 'plan.status.estimated')}</Badge>}
                          {it.event.custom && <Badge tone="brand">{t(lang, 'calendar.legend.custom')}</Badge>}
                        </span>
                        <span>{formatHijri(parseIso(it.occ.start), lang)}</span>
                      </span>
                    </span>
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="list-remove"
                    disabled={isBusy(it.event.id)}
                    onClick={() => onRemove(it.event.id)}
                    className="shrink-0 text-muted hover:bg-danger-soft hover:text-danger"
                  >
                    {t(lang, 'calendar.remove')}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
