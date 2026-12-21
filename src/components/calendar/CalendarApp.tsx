"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  buttonClass,
  cx,
  focusRing,
  SegmentedControl,
} from "@/components/ui";
import { t, type Lang } from "@/i18n/core";
import { DraftFailureAlert } from "@/components/plan-builder/DraftFailureAlert";
import { useDraftEvents } from "@/components/plan-builder/useDraftEvents";
import type { CalendarEventView } from "@/lib/draft";
import type { Recommendation, Selections } from "@/lib/recommend";
import { CustomEventForm } from "./CustomEventForm";
import { DayPanel, Plus, type RecState } from "./DayPanel";
import { ListView } from "./ListView";
import { MonthView } from "./MonthView";
import {
  covers,
  flattenItems,
  monthLabel,
  spanBounds,
  spanMonths,
} from "./util";
import { YearRibbon } from "@/components/site/YearRibbon";
import { hijriRange } from "@/components/site/year";

type Props = {
  lang: Lang;
  startMonth: string;
  weekStart: 0 | 1 | 6;
  primary: string;
  today: string;
  selections: Selections;
  initialEvents: CalendarEventView[];
};

type View = "month" | "list";

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg
    viewBox="0 0 20 20"
    className={`size-5 ${flip ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180"}`}
    aria-hidden
  >
    <path
      d="M12.5 4.5 7 10l5.5 5.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function CalendarApp({
  lang,
  startMonth,
  weekStart,
  primary,
  today,
  selections,
  initialEvents,
}: Props) {
  const draft = useDraftEvents(initialEvents);
  const months = useMemo(() => spanMonths(startMonth), [startMonth]);
  const bounds = useMemo(() => spanBounds(startMonth), [startMonth]);
  const items = useMemo(() => flattenItems(draft.events), [draft.events]);

  const [index, setIndex] = useState(() => {
    const i = months.findIndex((m) => m.key === today.slice(0, 7));
    return i >= 0 ? i : 0;
  });
  const [view, setView] = useState<View>("month");
  // Which way the last month switch went, so the grid slides in reading direction.
  const [dir, setDir] = useState<"next" | "prev" | null>(null);
  const goTo = (i: number) => {
    if (i === index) return;
    setDir(i > index ? "next" : "prev");
    setIndex(i);
  };
  const [day, setDay] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState<string | null>(null);
  const [recs, setRecs] = useState<RecState>({ status: "loading" });
  const recsRequested = useRef(false);
  const [dismissed, setDismissed] = useState(false);

  const month = months[index];
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const it of items)
      c.set(
        it.occ.start.slice(0, 7),
        (c.get(it.occ.start.slice(0, 7)) ?? 0) + 1,
      );
    return c;
  }, [items]);

  // Recommendations are fetched once, the first time a day is opened.
  useEffect(() => {
    if (!day || recsRequested.current) return;
    recsRequested.current = true;
    fetch("/api/recommendations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ selections, startMonth }),
    })
      .then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
      )
      .then((body: { items: Recommendation[] }) =>
        setRecs({ status: "ready", items: body.items }),
      )
      .catch(() => setRecs({ status: "error" }));
  }, [day, selections, startMonth]);

  useEffect(() => {
    if (draft.failure) setDismissed(false);
  }, [draft.failure]);

  const failureText =
    draft.failure && !dismissed
      ? t(
          lang,
          draft.failure === "add" ? "calendar.err.add" : "calendar.err.remove",
        )
      : null;
  const dayItems = day ? items.filter((it) => covers(it.occ, day)) : [];
  const empty = draft.events.length === 0;

  const openCustom = (date?: string) => {
    const d =
      date ?? (month.key === today.slice(0, 7) ? today : `${month.key}-01`);
    setCustomDate(
      d < bounds.min ? bounds.min : d > bounds.max ? bounds.max : d,
    );
  };

  const select = (iso: string) => {
    setDay(iso);
  };

  const jumpFromList = (iso: string) => {
    const i = months.findIndex((m) => m.key === iso.slice(0, 7));
    if (i >= 0) setIndex(i);
    setDay(iso);
  };

  const navBtn = cx(
    "flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-200",
    "hover:border-[#cdb9de] hover:bg-lav disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface",
    focusRing,
  );

  const ribbon = months.map((m) => ({
    key: m.key,
    short: monthLabel(lang, m.year, m.month0, "short"),
    label: monthLabel(lang, m.year, m.month0),
    added: counts.get(m.key) ?? 0,
  }));
  const pickMonth = (key: string) => {
    const i = months.findIndex((m) => m.key === key);
    if (i < 0) return;
    if (view === "list") {
      setIndex(i);
      document.getElementById(`lm-${key}`)?.scrollIntoView({ block: "start" });
      return;
    }
    goTo(i);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[34px] leading-tight font-bold text-ink md:text-[40px]">
            {t(lang, "calendar.title")}
          </h1>
          <p className="flex items-baseline gap-1.5 text-[15px] text-muted">
            <span
              data-testid="calendar-count"
              className="tabular font-display text-lg font-semibold text-brand"
            >
              {draft.count}
            </span>
            {t(lang, "calendar.count")}
          </p>
        </div>
        <Button data-testid="add-custom" onClick={() => openCustom()}>
          <Plus />
          {t(lang, "calendar.addCustom")}
        </Button>
      </header>

      <DraftFailureAlert
        lang={lang}
        failure={dismissed ? null : draft.failure}
        testId="calendar-error"
        onDismiss={() => {
          setDismissed(true);
          draft.clearFailure();
        }}
      />

      {empty ? (
        <section
          data-testid="calendar-empty"
          className="flex flex-col items-center gap-4 rounded-3xl bg-lav px-6 py-14 text-center md:py-20"
        >
          <span
            aria-hidden
            className="grid grid-cols-6 gap-1.5 rounded-2xl bg-surface p-3"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className="size-2.5 rounded-full"
                style={{
                  boxShadow: "inset 0 0 0 1.5px #cdb9de",
                  background: i === 8 ? "var(--brand)" : undefined,
                }}
              />
            ))}
          </span>
          <h2 className="font-display text-xl font-semibold text-ink">
            {t(lang, "calendar.empty.title")}
          </h2>
          <p className="max-w-md text-[16px] leading-relaxed text-[#5a4a6b]">
            {t(lang, "calendar.empty.body")}
          </p>
          <Link
            href="/"
            data-testid="calendar-empty-cta"
            className={buttonClass("primary", "md")}
          >
            {t(lang, "calendar.empty.cta")}
          </Link>
        </section>
      ) : (
        <>
          <YearRibbon
            label={t(lang, "calendar.monthStrip")}
            months={ribbon}
            current={view === "month" ? month.key : null}
            onPick={pickMonth}
            testIdPrefix="strip-"
            todayKey={today.slice(0, 7)}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl<View>
              label={t(lang, "calendar.views")}
              value={view}
              onChange={setView}
              options={[
                {
                  value: "month",
                  label: t(lang, "calendar.view.month"),
                  testId: "view-month",
                },
                {
                  value: "list",
                  label: t(lang, "calendar.view.list"),
                  testId: "view-list",
                },
              ]}
            />
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
              <li className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-3.5 w-6 rounded-full border border-dashed border-[#b9a6cc] bg-surface"
                />
                {t(lang, "calendar.legend.estimated")}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-3.5 rounded-full bg-today" />
                {t(lang, "planner.today")}
              </li>
            </ul>
          </div>

          {view === "month" ? (
            <section
              aria-label={monthLabel(lang, month.year, month.month0)}
              className="flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2
                    data-testid="month-title"
                    aria-live="polite"
                    className="font-display text-[22px] leading-tight font-semibold text-ink md:text-[26px]"
                  >
                    {monthLabel(lang, month.year, month.month0)}
                  </h2>
                  <p className="text-sm text-muted">
                    {hijriRange(month.year, month.month0, lang)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    data-testid="month-prev"
                    aria-label={t(lang, "calendar.prev")}
                    disabled={index === 0}
                    onClick={() => goTo(index - 1)}
                    className={navBtn}
                  >
                    <Chevron />
                  </button>
                  <button
                    type="button"
                    data-testid="month-next"
                    aria-label={t(lang, "calendar.next")}
                    disabled={index === 11}
                    onClick={() => goTo(index + 1)}
                    className={navBtn}
                  >
                    <Chevron flip />
                  </button>
                </div>
              </div>

              <div
                key={month.key}
                className={
                  dir === "next"
                    ? "yp-slide-next"
                    : dir === "prev"
                      ? "yp-slide-prev"
                      : undefined
                }
              >
                <MonthView
                  lang={lang}
                  year={month.year}
                  month0={month.month0}
                  weekStart={weekStart}
                  items={items}
                  today={today}
                  selected={day}
                  onSelect={select}
                />
              </div>
            </section>
          ) : (
            <ListView
              lang={lang}
              items={items}
              isBusy={draft.isBusy}
              onRemove={draft.removeRow}
              onSelect={jumpFromList}
            />
          )}
        </>
      )}

      {day && (
        <DayPanel
          lang={lang}
          iso={day}
          items={dayItems}
          recs={recs}
          isBusy={draft.isBusy}
          error={failureText}
          onRemove={draft.removeRow}
          onAdd={(id) => draft.add([id])}
          onAddCustom={() => {
            const d = day;
            setDay(null);
            openCustom(d);
          }}
          onClose={() => setDay(null)}
        />
      )}

      {customDate && (
        <CustomEventForm
          lang={lang}
          min={bounds.min}
          max={bounds.max}
          defaultDate={customDate}
          primary={primary}
          onClose={() => setCustomDate(null)}
          onSubmit={async (payload) => {
            const res = await draft.addCustom(payload);
            if (res.ok) {
              setCustomDate(null);
              const i = months.findIndex(
                (m) => m.key === payload.date.slice(0, 7),
              );
              if (i >= 0) setIndex(i);
            }
            return res;
          }}
        />
      )}
    </div>
  );
}
