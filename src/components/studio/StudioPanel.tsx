'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { docTitle, docLangs } from '@/components/calendar-document/doc';
import { FONT_FAMILY } from '@/components/calendar-document/fonts';
import { weekdayLabel } from '@/components/calendar/util';
import {
  Alert,
  Button,
  Container,
  cx,
  focusRing,
  inputClass,
  OptionCard,
  SegmentedControl,
  Toggle,
} from '@/components/ui';
import { JourneyBar } from '@/components/site/JourneyBar';
import { useReportCount } from '@/components/site/JourneyProvider';
import { closeDownload, openDownload } from '@/components/site/nav';
import { t, type Lang, type MessageKey } from '@/i18n/core';
import { colorName } from '@/lib/color-names';
import { FONT_KEYS, HEX_COLOR, TEMPLATE_KEYS, type Design, type TemplateKey } from '@/lib/design';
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
  initialLogoUrl: string | null;
  initialPalette: string[];
  events: CalendarEventView[];
};

type SaveState = 'saved' | 'saving' | 'error';
type Patch = Partial<Omit<Design, 'logoPath'>>;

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
      <h2 className="font-display text-lg font-extrabold text-ink">{title}</h2>
      {children}
    </section>
  );
}

const fieldLabel = 'flex flex-col gap-1.5 font-label text-[13px] font-medium text-ink';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={fieldLabel}>
      {label}
      {children}
    </label>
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

function ColorField({
  label,
  value,
  onChange,
  testId,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  testId: string;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-label text-[13px] font-medium text-ink">{label}</span>
      <div className="flex items-center gap-2 rounded-ctl border border-line-strong bg-surface p-1.5 transition-colors duration-150 focus-within:border-brand focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
        <input
          type="color"
          aria-label={label}
          data-testid={`${testId}-input`}
          value={value}
          onChange={(e) => onChange(e.target.value.toLowerCase())}
          className="size-8 shrink-0 cursor-pointer rounded-tag border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-tag [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
        />
        <input
          dir="ltr"
          aria-label={`${label} (hex)`}
          value={text}
          maxLength={7}
          onChange={(e) => {
            setText(e.target.value);
            if (HEX_COLOR.test(e.target.value)) onChange(e.target.value.toLowerCase());
          }}
          className="tabular w-full min-w-0 bg-transparent font-mono text-sm text-ink uppercase outline-none"
        />
      </div>
    </div>
  );
}

/** Tiny schematic of each template, so the cards show the layout difference at a glance. */
function TemplateThumb({
  template,
  primary,
  secondary,
}: {
  template: TemplateKey;
  primary: string;
  secondary: string;
}) {
  if (template === 'photo') {
    return (
      <svg viewBox="0 0 60 84" className="h-24 w-auto rounded-[3px] bg-white ring-1 ring-black/10" aria-hidden>
        <defs>
          <linearGradient id="rz-thumb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9d6e4" />
            <stop offset=".55" stopColor="#9aa9a0" />
            <stop offset="1" stopColor="#6b5a4e" />
          </linearGradient>
        </defs>
        <rect width="60" height="84" fill="url(#rz-thumb-sky)" />
        <path d="M0 62 Q14 52 30 58 L30 84 L0 84Z" fill="#5e5146" opacity=".55" />
        <rect x="30" width="30" height="84" fill="#6b5a4e" opacity=".55" />
        <rect x="4" y="5" width="9" height="5" rx=".6" fill="#fff" />
        <rect x="4" y="11" width="9" height="5" rx=".6" fill="#fff" />
        <rect x="39" y="6" width="12" height="3" rx=".8" fill={primary} />
        <rect x="38" y="14" width="14" height="3" rx=".8" fill="#fff" />
        <rect x="35" y="19" width="20" height="4" rx=".8" fill="#fff" opacity=".9" />
        {Array.from({ length: 35 }, (_, i) => (
          <rect
            key={i}
            x={33.4 + (i % 7) * 3.6}
            y={28 + Math.floor(i / 7) * 4}
            width="1.8"
            height="1.8"
            rx=".3"
            fill={i === 23 ? secondary : '#fff'}
            opacity={i === 23 ? 1 : i === 9 ? 0.55 : 0.85}
          />
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <rect
            key={`l${i}`}
            x={35 + (i % 2) * 3}
            y={51 + i * 4}
            width={i % 2 ? 17 : 20}
            height="1.4"
            rx=".7"
            fill="#fff"
            opacity=".75"
          />
        ))}
      </svg>
    );
  }
  if (template === 'modern') {
    return (
      <svg viewBox="0 0 60 84" className="h-24 w-auto rounded-[3px] bg-white ring-1 ring-black/10" aria-hidden>
        <rect width="60" height="18" fill={primary} />
        <circle cx="6" cy="20" r="9" fill={secondary} />
        <rect x="34" y="5" width="20" height="4" rx="1" fill="#fff" />
        <rect x="40" y="11" width="14" height="2" rx="1" fill="#fff" opacity=".7" />
        {Array.from({ length: 30 }, (_, i) => (
          <rect
            key={i}
            x={4 + (i % 6) * 8.8}
            y={24 + Math.floor(i / 6) * 9.6}
            width="7.6"
            height="8.4"
            rx="1.4"
            fill={primary}
            opacity={i % 6 === 0 ? 0.16 : 0.07}
          />
        ))}
        <rect x="31" y="30" width="7" height="2.4" rx="1.2" fill={primary} />
        <rect x="13" y="49" width="7" height="2.4" rx="1.2" fill={secondary} />
        <rect x="4" y="74" width="52" height="0.5" fill="#ddd" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 84" className="h-24 w-auto rounded-[3px] bg-white ring-1 ring-black/10" aria-hidden>
      <rect x="2.5" y="2.5" width="55" height="79" fill="none" stroke={primary} strokeWidth="0.9" />
      <rect x="3.6" y="3.6" width="52.8" height="76.8" fill="none" stroke={primary} strokeWidth="0.3" />
      <circle cx="30" cy="11" r="3.4" fill={primary} opacity=".25" />
      <rect x="20" y="17" width="20" height="3.4" rx=".4" fill={primary} />
      <rect x="8" y="18.2" width="9" height="1" fill={secondary} />
      <rect x="43" y="18.2" width="9" height="1" fill={secondary} />
      <rect x="7" y="25" width="46" height="4" fill={primary} />
      <rect x="7" y="25" width="46" height="44" fill="none" stroke={primary} strokeWidth=".5" />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`h${i}`} x1="7" x2="53" y1={29 + i * 8} y2={29 + i * 8} stroke={primary} strokeWidth=".25" />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line
          key={`v${i}`}
          y1="25"
          y2="69"
          x1={7 + (i + 1) * 6.57}
          x2={7 + (i + 1) * 6.57}
          stroke={primary}
          strokeWidth=".25"
        />
      ))}
      <rect x="9" y="40" width="1.2" height="1.2" fill={secondary} />
      <rect x="11" y="40" width="3.6" height="1.2" fill="#555" opacity=".5" />
      <rect x="7" y="73" width="46" height="0.4" fill={secondary} />
    </svg>
  );
}

const TEMPLATE_TEXT: Record<TemplateKey, { name: MessageKey; desc: MessageKey }> = {
  photo: { name: 'studio.template.photo', desc: 'studio.template.photo.desc' },
  modern: {
    name: 'studio.template.modern',
    desc: 'studio.template.modern.desc',
  },
  official: {
    name: 'studio.template.official',
    desc: 'studio.template.official.desc',
  },
};

export function StudioPanel({
  lang,
  sectors,
  initialSector,
  turnstileSiteKey,
  startMonth,
  initialDesign,
  initialLogoUrl,
  initialPalette,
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
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [palette, setPalette] = useState(initialPalette);
  const [paletteTarget, setPaletteTarget] = useState<'primary' | 'secondary'>('primary');
  const [upload, setUpload] = useState<{
    busy: boolean;
    error: MessageKey | null;
  }>({ busy: false, error: null });
  const fileInput = useRef<HTMLInputElement>(null);
  const saver = useDesignSaver();

  const update = (patch: Patch) => {
    setDesign((d) => ({ ...d, ...patch }));
    saver.queue(patch);
  };

  const snapshot = useMemo(
    () => assembleSnapshot(design, startMonth, events, logoUrl),
    [design, startMonth, events, logoUrl],
  );
  const defaultTitle = docTitle({ ...design, title: '' }, docLangs(design.language).main, snapshot);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUpload({ busy: true, error: null });
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch('/api/draft/logo', {
        method: 'POST',
        body: form,
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setLogoUrl(body.logoUrl);
        setPalette(body.palette ?? []);
        setUpload({ busy: false, error: null });
      } else {
        const code = ['TOO_LARGE', 'BAD_TYPE', 'CORRUPT'].includes(body.error) ? body.error : 'generic';
        setUpload({
          busy: false,
          error: `studio.logo.err.${code}` as MessageKey,
        });
      }
    } catch {
      setUpload({ busy: false, error: 'studio.logo.err.generic' });
    }
    if (fileInput.current) fileInput.current.value = '';
  }

  async function removeLogo() {
    const res = await fetch('/api/draft/logo', { method: 'DELETE' }).catch(() => null);
    if (res?.ok) {
      setLogoUrl(null);
      setPalette([]);
    }
  }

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
            <h1 className="font-display text-[44px] leading-[1.05] font-black text-white md:text-[64px]">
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
            orgName={
              (lang === 'en' ? design.orgNameEn || design.orgNameAr : design.orgNameAr || design.orgNameEn) ?? ''
            }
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
          <aside className="order-2 divide-y divide-line overflow-hidden rounded-panel border border-line-strong bg-surface lg:order-1">
            <Section title={t(lang, 'studio.section.identity')}>
              <Field label={t(lang, 'studio.orgNameAr')}>
                <input
                  data-testid="org-name-ar"
                  dir="rtl"
                  maxLength={120}
                  value={design.orgNameAr}
                  onChange={(e) => update({ orgNameAr: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t(lang, 'studio.orgNameEn')}>
                <input
                  data-testid="org-name-en"
                  dir="ltr"
                  maxLength={120}
                  value={design.orgNameEn}
                  onChange={(e) => update({ orgNameEn: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Labeled label={t(lang, 'studio.logo')}>
                <div className="flex items-center gap-3 rounded-ctl border border-dashed border-line-strong bg-bg-subtle p-3">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-tag bg-white ring-1 ring-line">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logoUrl}
                        alt=""
                        data-testid="logo-thumb"
                        className="max-h-full max-w-full object-contain p-1"
                      />
                    ) : (
                      <svg viewBox="0 0 24 24" className="size-6 text-muted" aria-hidden>
                        <path
                          d="M4 17l4.5-5 3.5 4 2.5-3L20 17M4 5h16v14H4z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col items-start gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        className={cx(
                          'inline-flex min-h-9 cursor-pointer items-center rounded-ctl border border-line-strong bg-surface px-3 font-label text-sm font-semibold text-ink transition-colors duration-150 hover:border-brand hover:text-brand',
                          'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand',
                        )}
                      >
                        {upload.busy
                          ? t(lang, 'studio.logo.uploading')
                          : t(lang, logoUrl ? 'studio.logo.replace' : 'studio.logo.choose')}
                        <input
                          ref={fileInput}
                          type="file"
                          data-testid="logo-input"
                          accept="image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg"
                          className="sr-only"
                          disabled={upload.busy}
                          onChange={(e) => void onFile(e.target.files?.[0])}
                        />
                      </label>
                      {logoUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid="logo-remove"
                          onClick={() => void removeLogo()}
                          className="text-muted hover:bg-danger-soft hover:text-danger"
                        >
                          {t(lang, 'studio.logo.remove')}
                        </Button>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted">{t(lang, 'studio.logo.hint')}</p>
                  </div>
                </div>
                {upload.error && (
                  <p role="alert" data-testid="logo-error" className="text-[13px] text-danger">
                    {t(lang, upload.error)}
                  </p>
                )}
              </Labeled>
            </Section>

            <Section title={t(lang, 'studio.section.colors')}>
              {palette.length > 0 && (
                <div className="flex flex-col gap-3 rounded-ctl bg-bg-subtle p-3 ring-1 ring-line">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-ink">{t(lang, 'studio.palette')}</span>
                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-muted">{t(lang, 'studio.palette.applyTo')}</span>
                      {(['primary', 'secondary'] as const).map((target) => (
                        <button
                          key={target}
                          type="button"
                          data-testid={`palette-target-${target}`}
                          aria-pressed={paletteTarget === target}
                          onClick={() => setPaletteTarget(target)}
                          className={cx(
                            'min-h-7 rounded-tag px-2 font-label font-medium transition-colors duration-150',
                            focusRing,
                            paletteTarget === target ? 'bg-brand text-white' : 'text-muted hover:text-brand',
                          )}
                        >
                          {t(lang, target === 'primary' ? 'studio.primary' : 'studio.secondary')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {palette.map((c) => (
                      <button
                        key={c}
                        type="button"
                        data-testid="palette-swatch"
                        data-color={c}
                        aria-label={`${colorName(lang, c)} ${c}`}
                        title={c}
                        onClick={() => update({ [paletteTarget]: c })}
                        className={cx(
                          'size-9 rounded-tag ring-2 ring-offset-2 transition-shadow duration-150',
                          focusRing,
                          design[paletteTarget] === c ? 'ring-ink' : 'ring-transparent hover:ring-line-strong',
                        )}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <ColorField
                  label={t(lang, 'studio.primary')}
                  value={design.primary}
                  onChange={(primary) => update({ primary })}
                  testId="primary"
                />
                <ColorField
                  label={t(lang, 'studio.secondary')}
                  value={design.secondary}
                  onChange={(secondary) => update({ secondary })}
                  testId="secondary"
                />
              </div>
            </Section>

            <Section title={t(lang, 'studio.section.font')}>
              <div
                role="radiogroup"
                aria-label={t(lang, 'studio.section.font')}
                className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
              >
                {FONT_KEYS.map((key) => (
                  <OptionCard
                    key={key}
                    testId={`font-${key}`}
                    role="radio"
                    selected={design.font === key}
                    onSelect={() => update({ font: key })}
                    title={t(lang, `studio.font.${key}` as MessageKey)}
                    className="min-h-0 py-2.5"
                  >
                    <span className="text-lg leading-snug text-ink" style={{ fontFamily: FONT_FAMILY[key] }} dir="rtl">
                      {t('ar', 'studio.font.sample')}
                    </span>
                  </OptionCard>
                ))}
              </div>
            </Section>

            <Section title={t(lang, 'studio.section.template')}>
              <div className="grid grid-cols-3 gap-2.5">
                {TEMPLATE_KEYS.map((key) => (
                  <OptionCard
                    key={key}
                    testId={`template-${key}`}
                    selected={design.template === key}
                    onSelect={() => update({ template: key })}
                    title={t(lang, TEMPLATE_TEXT[key].name)}
                    description={t(lang, TEMPLATE_TEXT[key].desc)}
                    className="items-center p-3 text-center"
                  >
                    <TemplateThumb template={key} primary={design.primary} secondary={design.secondary} />
                  </OptionCard>
                ))}
              </div>
            </Section>

            <Section title={t(lang, 'studio.section.content')}>
              <Field label={t(lang, 'studio.title.label')}>
                <input
                  data-testid="doc-title"
                  maxLength={120}
                  value={design.title}
                  placeholder={defaultTitle}
                  onChange={(e) => update({ title: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t(lang, 'studio.subtitle.label')}>
                <input
                  data-testid="doc-subtitle"
                  maxLength={120}
                  value={design.subtitle}
                  onChange={(e) => update({ subtitle: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </Section>

            <Section title={t(lang, 'studio.section.contacts')}>
              <p className="-mt-2 text-xs leading-relaxed text-muted">{t(lang, 'studio.contacts.hint')}</p>
              {(
                [
                  ['website', 'website', 'example.com'],
                  ['xHandle', 'x', '@'],
                  ['instagram', 'instagram', '@'],
                  ['linkedin', 'linkedin', 'linkedin.com/company/…'],
                ] as const
              ).map(([field, key, placeholder]) => (
                <Field key={field} label={t(lang, `studio.contact.${key}`)}>
                  <input
                    data-testid={`contact-${key}`}
                    maxLength={80}
                    dir="ltr"
                    value={design[field]}
                    placeholder={placeholder}
                    onChange={(e) => update({ [field]: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              ))}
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
                <Toggle
                  label={t(lang, 'studio.colorByKind')}
                  checked={design.colorByKind}
                  onChange={(colorByKind) => update({ colorByKind })}
                  testId="toggle-color-by-kind"
                />
                {design.template !== 'photo' && (
                  <Toggle
                    label={t(lang, 'studio.notesArea')}
                    checked={design.notesArea}
                    onChange={(notesArea) => update({ notesArea })}
                    testId="toggle-notes"
                  />
                )}
              </div>
              <p className="rounded-ctl bg-bg-subtle px-3 py-2.5 text-xs leading-relaxed text-muted ring-1 ring-line">
                {t(lang, 'studio.stampNote')}
              </p>
            </Section>
          </aside>

          <div className="order-1 min-w-0 rounded-panel bg-brand-wash p-4 sm:p-6 lg:sticky lg:top-[88px] lg:order-2">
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
