'use client';

import { Alert, Button } from '@/components/ui';
import { formatHijri } from '@/lib/dates/hijri';
import { t, type Lang } from '@/i18n/core';
import type { Recommendation } from '@/lib/recommend';
import { Modal } from './Modal';
import { dayLabel, parseIso, type CalendarItem } from './util';

export const Plus = () => (
  <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
    <path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Dot = ({ color }: { color: string }) => (
  <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ background: color }} />
);

export type RecState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: Recommendation[] };

type Props = {
  lang: Lang;
  iso: string;
  items: CalendarItem[];
  recs: RecState;
  isBusy: (id: string) => boolean;
  onRemove: (rowId: string) => void;
  onAdd: (eventId: string) => void;
  onAddCustom: () => void;
  onClose: () => void;
  error: string | null;
};

export function DayPanel({ lang, iso, items, recs, isBusy, onRemove, onAdd, onAddCustom, onClose, error }: Props) {
  const addedIds = new Set(items.flatMap((it) => (it.event.eventId ? [it.event.eventId] : [])));
  const suggestions =
    recs.status === 'ready'
      ? recs.items.filter((r) => !addedIds.has(r.eventId) && r.occurrences.some((o) => o.start <= iso && iso <= o.end))
      : [];

  return (
    <Modal title={dayLabel(lang, iso)} closeLabel={t(lang, 'calendar.day.close')} onClose={onClose} testId="day-panel">
      <p className="mb-5 font-label text-sm font-medium text-brand">{formatHijri(parseIso(iso), lang)}</p>
      {error && (
        <Alert tone="danger" testId="day-error" className="mb-4">
          {error}
        </Alert>
      )}

      <h3 className="mb-2 font-label text-xs font-semibold text-ink">{t(lang, 'calendar.day.added')}</h3>
      {items.length === 0 ? (
        <p
          className="mb-6 rounded-ctl border border-dashed border-line-strong px-3 py-3 text-sm text-muted"
          data-testid="day-none"
        >
          {t(lang, 'calendar.day.none')}
        </p>
      ) : (
        <ul className="mb-6 flex flex-col divide-y divide-line border-y border-line">
          {items.map((it) => (
            <li
              key={`${it.event.id}-${it.occ.start}`}
              data-testid="day-item"
              className="flex items-center gap-3 py-2.5 ps-1 pe-0"
            >
              <Dot color={it.event.color} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[15px] font-extrabold break-words text-ink">
                  {it.event.title}
                </span>
                {it.occ.status === 'estimated' && (
                  <span className="text-xs text-warning">{t(lang, 'plan.status.estimated')}</span>
                )}
              </span>
              <Button
                variant="ghost"
                size="sm"
                data-testid="day-remove"
                aria-label={t(lang, 'calendar.removeOne').replace('{title}', it.event.title)}
                disabled={isBusy(it.event.id)}
                onClick={() => onRemove(it.event.id)}
                className="shrink-0 text-muted hover:bg-danger-soft hover:text-danger"
              >
                {t(lang, 'calendar.remove')}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {(recs.status !== 'ready' || suggestions.length > 0) && (
        <h3 className="mb-2 font-label text-xs font-semibold text-ink">{t(lang, 'calendar.day.recommended')}</h3>
      )}
      {recs.status === 'loading' && <p className="mb-6 text-sm text-muted">{t(lang, 'calendar.day.loading')}</p>}
      {recs.status === 'error' && (
        <p className="mb-6 text-sm text-danger" data-testid="day-rec-error">
          {t(lang, 'calendar.day.recError')}
        </p>
      )}
      {recs.status === 'ready' && suggestions.length > 0 && (
        <ul className="mb-6 flex flex-col gap-2" data-testid="day-recs">
          {suggestions.map((r) => (
            <li
              key={r.eventId}
              data-testid="day-rec"
              className="flex items-center gap-3 rounded-ctl border border-dashed border-line-strong py-2 ps-3 pe-2"
            >
              <Dot color={r.color ?? 'var(--brand)'} />
              <span className="min-w-0 flex-1 text-sm font-semibold break-words text-ink">
                {lang === 'en' ? r.titleEn : r.titleAr}
              </span>
              <Button
                variant="secondary"
                size="sm"
                data-testid="day-rec-add"
                disabled={isBusy(r.eventId)}
                onClick={() => onAdd(r.eventId)}
                className="shrink-0"
              >
                {!isBusy(r.eventId) && <Plus />}
                {t(lang, isBusy(r.eventId) ? 'plan.adding' : 'plan.add')}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Button variant="secondary" onClick={onAddCustom} data-testid="day-add-custom" className="w-full">
        <Plus />
        {t(lang, 'calendar.day.addCustomHere')}
      </Button>
    </Modal>
  );
}
