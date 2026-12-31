'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { weekdayLabel } from '@/components/calendar/util';
import { Alert, Button, buttonClass, Container, cx, focusRing, SegmentedControl, Toggle } from '@/components/ui';
import { JourneyBar } from '@/components/site/JourneyBar';
import { useReportCount } from '@/components/site/JourneyProvider';
import { closeDownload, openDownload } from '@/components/site/nav';
import { t, tn, type Lang, type MessageKey } from '@/i18n/core';
import type { CustomerDesign, Design } from '@/lib/design';
import type { CalendarEventView } from '@/lib/draft';
import { assembleSnapshot } from '@/lib/snapshot-core';
import { calendarYearLabel } from '@/lib/year-label';
import { DownloadDialog, type SectorOption } from './DownloadDialog';
import { StudioPreview } from './StudioPreview';

type Props = {
  lang: Lang;
  sectors: SectorOption[];
  initialSector: string | null;
  turnstileSiteKey: string | null;
  startMonth: string;
  initialDesign: Design;
  events: CalendarEventView[];
};

type SaveState = 'saved' | 'saving' | 'error';
type Patch = Partial<CustomerDesign>;

const SAVE_DELAY = 400;

/** Debounced PATCH of design changes; reports saved/saving/error. */
function useDesignSaver() {
  const pending = useRef<Patch>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef(new Set<Promise<boolean>>());
  const [state, setState] = useState<SaveState>('saved');

  const flush = useCallback(async (keepalive = false) => {
    timer.current = null;
    const body = pending.current;
    pending.current = {};
    if (!Object.keys(body).length) return true;
    const request = fetch('/api/draft', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ design: body }),
      keepalive,
    }).then(
      (res) => res.ok,
      () => false,
    );
    inflight.current.add(request);
    const ok = await request;
    inflight.current.delete(request);
    if (!ok) setState('error');
    else if (!inflight.current.size && !timer.current && !Object.keys(pending.current).length) setState('saved');
    return ok;
  }, []);

  /** Sends pending changes now and waits for every save in flight (before freezing a download). */
  const settle = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    const results = await Promise.all([flush(), ...inflight.current]);
    return results.every(Boolean);
  }, [flush]);

  const queue = useCallback(
    (patch: Patch) => {
      pending.current = { ...pending.current, ...patch };
      setState('saving');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY);
    },
    [flush],
  );

  useEffect(() => {
    const onHide = () => void flush(true);
    window.addEventListener('pagehide', onHide);
    return () => window.removeEventListener('pagehide', onHide);
  }, [flush]);

  return { state, queue, settle };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 px-5 py-6">
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-label text-[13px] font-medium text-ink">{label}</span>
      {children}
    </div>
  );
}

export function StudioPanel({
  lang,
  sectors,
  initialSector,
  turnstileSiteKey,
  startMonth,
  initialDesign,
  events,
}: Props) {
  // The dialog's open state is its address (/studio?download=1), so the steps mark it and Back closes it.
  const downloadOpen = useSearchParams().get('download') === '1';
  const closing = useRef(false);
  useEffect(() => {
    closing.current = false;
  }, [downloadOpen]);
  const onCloseDownload = () => {
    if (closing.current) return;
    closing.current = true;
    closeDownload();
  };
  useReportCount(events.length);
  const [design, setDesign] = useState<Design>(initialDesign);
  const saver = useDesignSaver();

  const update = (patch: Patch) => {
    setDesign((d) => ({ ...d, ...patch }));
    saver.queue(patch);
  };

  const snapshot = useMemo(() => assembleSnapshot(design, startMonth, events, null), [design, startMonth, events]);

  const saveLabel: Record<SaveState, MessageKey> = {
    saved: 'studio.save.saved',
    saving: 'studio.save.saving',
    error: 'studio.save.error',
  };

  /** On the purple band: a lit dot when saved, a pulsing one while saving, a white one with white text on error. */
  const saveDot: Record<SaveState, string> = {
    saved: 'bg-[#7ee0a8]',
    saving: 'animate-pulse bg-[#f5c66b]',
    error: 'bg-white',
  };

  return (
    <div className="flex flex-col pb-16">
      <section className="rz-band">
        <Container className="py-10 md:py-14">
          <div className="flex max-w-xl flex-col gap-3">
            <h1 className="font-display text-[44px] leading-[1.05] font-light text-white md:text-[64px]">
              {t(lang, 'studio.title')}
            </h1>
            <p className="text-base leading-[1.7] text-on-brand-muted">{t(lang, 'studio.subtitle')}</p>
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-6 pt-8 md:pt-10">
        {downloadOpen && (
          <DownloadDialog
            lang={lang}
            sector={initialSector}
            sectors={sectors}
            turnstileSiteKey={turnstileSiteKey}
            yearLabel={calendarYearLabel(startMonth)}
            beforeSubmit={saver.settle}
            onClose={onCloseDownload}
          />
        )}

        {events.length === 0 && (
          <Alert tone="info">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {t(lang, 'studio.empty')}
              <Link
                href="/#plan"
                className={cx('rounded-tag font-semibold text-brand underline underline-offset-4', focusRing)}
              >
                {t(lang, 'studio.empty.cta')}
              </Link>
            </span>
          </Alert>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-8">
          <aside className="order-2 divide-y divide-line overflow-hidden rounded-panel border border-line-strong bg-surface lg:sticky lg:top-[88px] lg:order-1">
            <Section title={t(lang, 'studio.section.occasions')}>
              <div className="flex items-center justify-between gap-3">
                <span className="font-label text-sm text-muted">{tn(lang, 'calendar.count.short', events.length)}</span>
                <Link href="/calendar" data-testid="edit-occasions" className={buttonClass('secondary', 'sm')}>
                  {t(lang, 'studio.occasions.edit')}
                </Link>
              </div>
            </Section>

            <Section title={t(lang, 'studio.section.options')}>
              <Labeled label={t(lang, 'studio.language')}>
                <SegmentedControl
                  label={t(lang, 'studio.language')}
                  value={design.language}
                  onChange={(language) => update({ language })}
                  className="w-full"
                  options={(['ar', 'en', 'bi'] as const).map((v) => ({
                    value: v,
                    label: t(lang, `studio.language.${v}`),
                    testId: `language-${v}`,
                  }))}
                />
              </Labeled>
              <Labeled label={t(lang, 'studio.weekStart')}>
                <SegmentedControl
                  label={t(lang, 'studio.weekStart')}
                  value={String(design.weekStart) as '6' | '0' | '1'}
                  onChange={(v) => update({ weekStart: Number(v) as 0 | 1 | 6 })}
                  className="w-full"
                  options={(['6', '0', '1'] as const).map((d) => ({
                    value: d,
                    label: weekdayLabel(lang, Number(d), 'long'),
                    testId: `weekstart-${d}`,
                  }))}
                />
              </Labeled>
              <div className="flex flex-col">
                <Toggle
                  label={t(lang, 'studio.hijri')}
                  checked={design.showHijri}
                  onChange={(showHijri) => update({ showHijri })}
                  testId="toggle-hijri"
                />
                <Toggle
                  label={t(lang, 'studio.descriptions')}
                  checked={design.showDescriptions}
                  onChange={(showDescriptions) => update({ showDescriptions })}
                  testId="toggle-descriptions"
                />
              </div>
              <p className="rounded-ctl bg-bg-subtle px-3 py-2.5 text-xs leading-relaxed text-muted ring-1 ring-line">
                {t(lang, 'studio.stampNote')}
              </p>
            </Section>
          </aside>

          <div className="order-1 min-w-0 rounded-panel bg-brand-wash p-4 sm:p-6 lg:order-2">
            <StudioPreview lang={lang} snapshot={snapshot} />
          </div>
        </div>
      </Container>

      <JourneyBar
        back={{ href: '/calendar', label: t(lang, 'journey.back.calendar') }}
        next={
          <Button
            variant="inverse"
            size="sm"
            data-testid="download"
            aria-haspopup="dialog"
            onClick={openDownload}
            className="shrink-0"
          >
            <svg viewBox="0 0 20 20" className="size-4 max-[400px]:hidden" aria-hidden>
              <path
                d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t(lang, 'studio.download')}
          </Button>
        }
      >
        <span
          data-testid="save-state"
          data-state={saver.state}
          role="status"
          className={cx(
            'flex items-center gap-2 font-label text-sm leading-tight font-medium',
            saver.state === 'error' ? 'text-white' : 'text-on-brand-muted',
          )}
        >
          <span aria-hidden className={cx('size-2 shrink-0 rounded-[1px]', saveDot[saver.state])} />
          {t(lang, saveLabel[saver.state])}
        </span>
      </JourneyBar>
    </div>
  );
}
