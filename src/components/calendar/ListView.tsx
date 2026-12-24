'use client';

import { Badge, Button, focusRing, cx } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang } from '@/i18n/core';
import { monthLabel, parseIso, shortDate, type CalendarItem } from './util';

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
            className="mb-0 flex items-baseline gap-3 border-b-2 border-ink pb-3 font-display text-[28px] leading-tight font-black text-ink md:text-[36px]"
          >
            <span>{monthLabel(lang, Number(key.slice(0, 4)), Number(key.slice(5)) - 1)}</span>
            <span className="tabular font-label text-sm font-semibold text-brand">{rows.length}</span>
          </h3>
          <ul className="flex flex-col divide-y divide-line border-b border-line">
            {rows.map((it) => {
              const range = it.occ.end !== it.occ.start;
              const estimated = it.occ.status === 'estimated';
              return (
                <li
                  key={`${it.event.id}-${it.occ.start}`}
                  data-testid="list-item"
                  className="flex items-center gap-3 py-3 ps-1 pe-0"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(it.occ.start)}
                    className={cx('-m-1 flex min-w-0 flex-1 items-center gap-4 rounded-tag p-1 text-start', focusRing)}
                  >
                    <span className="tabular w-14 shrink-0 text-center">
                      <span className="block font-display text-[36px] leading-none font-black text-brand">
                        {Number(it.occ.start.slice(8))}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden
                          className="size-2 shrink-0 rounded-[1px]"
                          style={{ background: it.event.color }}
                        />
                        <span className="min-w-0 font-display text-base font-extrabold break-words text-ink">
                          {it.event.title}
                        </span>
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
