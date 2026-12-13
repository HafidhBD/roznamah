'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { t, type MessageKey } from '@/i18n/core';
import { Badge, Button, cx, inputClass } from '@/components/ui';

export type OccurrenceRow = {
  year: number;
  computed: string[];
  effective: { start: string; status: 'confirmed' | 'estimated' }[];
  override: { startDate: string; status: 'confirmed' | 'estimated'; sourceUrl: string | null } | null;
};

const L = (key: MessageKey) => t('ar', key);
const box = cx(inputClass, 'py-2');

export function OccurrenceEditor({
  eventId,
  rows,
  initialYear,
}: {
  eventId: string;
  rows: OccurrenceRow[];
  initialYear: number;
}) {
  const router = useRouter();
  const pick = (year: number) => rows.find((r) => r.year === year);
  const defaults = (year: number) => {
    const r = pick(year);
    return {
      startDate: r?.override?.startDate ?? r?.effective[0]?.start ?? '',
      status: r?.override?.status ?? 'confirmed',
      sourceUrl: r?.override?.sourceUrl ?? '',
    };
  };
  const [year, setYear] = useState(initialYear);
  const [form, setForm] = useState(() => defaults(initialYear));
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  function selectYear(y: number) {
    setYear(y);
    setForm(defaults(y));
    setMsg(null);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/admin/events/${eventId}/occurrences`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ year, startDate: form.startDate, status: form.status, sourceUrl: form.sourceUrl }),
    });
    setMsg(res.ok ? { kind: 'ok', text: L('admin.occ.saved') } : { kind: 'error', text: L('admin.occ.error') });
    if (res.ok) router.refresh();
  }

  async function remove() {
    const res = await fetch(`/api/admin/events/${eventId}/occurrences?year=${year}`, { method: 'DELETE' });
    setMsg(res.ok ? { kind: 'ok', text: L('admin.occ.saved') } : { kind: 'error', text: L('admin.occ.error') });
    if (res.ok) router.refresh();
  }

  return (
    <section
      id="occurrences"
      className="flex max-w-4xl scroll-mt-6 flex-col gap-5 rounded-xl border border-line bg-surface p-5 md:p-6"
    >
      <h2 className="font-display text-lg font-semibold text-ink">{L('admin.occ.title')}</h2>
      <div className="relative overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[560px] text-start text-sm" data-testid="occurrence-table">
          <thead className="border-b border-line bg-bg-subtle text-[13px] text-muted">
            <tr>
              <th className="px-4 py-2.5 text-start font-medium">{L('admin.occ.year')}</th>
              <th className="px-4 py-2.5 text-start font-medium">{L('admin.occ.computed')}</th>
              <th className="px-4 py-2.5 text-start font-medium">{L('admin.occ.effective')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.year} data-testid={`occ-row-${r.year}`}>
                <td className="tabular px-4 py-3 font-medium text-ink">{r.year}</td>
                <td className="tabular px-4 py-3 text-muted" dir="ltr">
                  {r.computed.join(' , ') || L('admin.occ.none')}
                </td>
                <td className="px-4 py-3">
                  <span className="flex flex-wrap items-center gap-2">
                    {r.effective.length ? (
                      r.effective.map((o) => (
                        <span key={o.start} className="flex items-center gap-1.5">
                          <span dir="ltr" className="tabular text-ink">
                            {o.start}
                          </span>
                          <Badge tone={o.status === 'confirmed' ? 'success' : 'warning'}>
                            {L(`admin.occ.${o.status}` as MessageKey)}
                          </Badge>
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">{L('admin.occ.none')}</span>
                    )}
                    {r.override && <Badge tone="brand">{L('admin.occ.override')}</Badge>}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={save} className="grid gap-4 md:grid-cols-4" data-testid="occurrence-form">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          <span>{L('admin.occ.year')}</span>
          <select
            value={year}
            onChange={(e) => selectYear(Number(e.target.value))}
            data-testid="occ-year"
            className={box}
          >
            {rows.map((r) => (
              <option key={r.year} value={r.year}>
                {r.year}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          <span>{L('admin.occ.startDate')}</span>
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            data-testid="occ-date"
            className={box}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          <span>{L('admin.occ.status')}</span>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as 'confirmed' | 'estimated' })}
            data-testid="occ-status"
            className={box}
          >
            <option value="confirmed">{L('admin.occ.confirmed')}</option>
            <option value="estimated">{L('admin.occ.estimated')}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          <span>{L('admin.occ.sourceUrl')}</span>
          <input
            type="url"
            dir="ltr"
            value={form.sourceUrl}
            onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
            className={box}
          />
        </label>
        <div className="flex items-center gap-3 md:col-span-4">
          <Button type="submit" data-testid="occ-save">
            {L('admin.occ.save')}
          </Button>
          {pick(year)?.override && (
            <Button variant="secondary" onClick={remove} data-testid="occ-remove">
              {L('admin.occ.remove')}
            </Button>
          )}
          {msg && (
            <span
              role={msg.kind === 'error' ? 'alert' : 'status'}
              data-testid="occ-status-msg"
              className={cx('text-sm font-medium', msg.kind === 'error' ? 'text-danger' : 'text-success')}
            >
              {msg.text}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
