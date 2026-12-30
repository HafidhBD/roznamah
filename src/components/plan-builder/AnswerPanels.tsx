'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { t, type Lang } from '@/i18n/core';
import { pickedLabel, type StepKey } from './picked';

export type AnswerStep = {
  key: StepKey;
  options: { key: string; label: string }[];
  selected: string[];
  /** Only one option may be chosen. */
  single?: boolean;
  optional?: boolean;
  onToggle: (key: string) => void;
};

type Props = {
  lang: Lang;
  steps: AnswerStep[];
  /** The start month and the «suggest» action, under the panels. */
  children: ReactNode;
};

const Tick = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="m4 8.4 2.7 2.7L12 5.6" />
  </svg>
);

/** After a single choice the next question opens by itself, once the tick has been seen. */
const ADVANCE_MS = 380;

/**
 * The four questions as four standing cards on a plum stage, a silver ribbon passing behind them: one card is
 * open and holds its options, the others are closed photographs with a numeral, their title and their answer.
 * On narrow screens the same cards stack and open downward.
 */
export function AnswerPanels({ lang, steps, children }: Props) {
  const firstOpen = steps.findIndex((s) => !s.selected.length);
  const [open, setOpen] = useState(Math.max(0, firstOpen));
  const titles = useRef<(HTMLHeadingElement | null)[]>([]);
  const moved = useRef(false);
  /** The card that opens next by itself, after a single choice; null when none is due. */
  const [due, setDue] = useState<number | null>(null);

  const show = (i: number) => {
    moved.current = true;
    setDue(null);
    setOpen(i);
  };
  useEffect(() => {
    if (due === null) return;
    const timer = setTimeout(() => show(due), ADVANCE_MS);
    // Whatever the visitor does next (another answer, «suggest») wins over the card opening by itself.
    const stop = () => setDue(null);
    document.addEventListener('pointerdown', stop);
    document.addEventListener('keydown', stop);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', stop);
      document.removeEventListener('keydown', stop);
    };
  }, [due]);

  // The control that opened a card is gone once it opens, so focus goes to the card's title.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const title = titles.current[open];
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  const toggle = (step: AnswerStep, i: number, key: string) => {
    const adding = !step.selected.includes(key);
    step.onToggle(key);
    setDue(step.single && adding && i + 1 < steps.length && !steps[i + 1].selected.length ? i + 1 : null);
  };

  const heading = t(lang, 'plan.title');
  const lastWord = heading.lastIndexOf(' ') + 1;

  return (
    <section id="plan" aria-labelledby="plan-title" className="rz-answers">
      <div className="rz-answers__inner">
        <header className="rz-answers__head">
          <h2 id="plan-title">
            {heading.slice(0, lastWord)}
            <span className="rz-long-kaf">{heading.slice(lastWord)}</span>
          </h2>
          <p className="tabular" data-testid="plan-question">
            {t(lang, 'plan.question').replace('{n}', String(open + 1))}
          </p>
        </header>

        <div className="rz-answers__stage">
          {/* eslint-disable-next-line @next/next/no-img-element -- decoration, sized in CSS */}
          <img className="rz-answers__ribbon" src="/hero/ribbon.webp" alt="" width={2000} height={349} loading="lazy" />
          <div className="rz-answers__row" data-open={open + 1}>
            {steps.map((step, i) => {
              const isOpen = i === open;
              const title = t(lang, `plan.step.${step.key}`);
              const chosen = step.options.filter((o) => step.selected.includes(o.key));
              const next = steps[i + 1];
              return (
                <div
                  key={step.key}
                  className="rz-answer"
                  data-open={isOpen || undefined}
                  data-testid={`answer-${step.key}`}
                >
                  <div className="rz-answer__card">
                    <picture>
                      <source media="(max-width: 63.99rem)" srcSet={`/plan/${i + 1}-strip.webp`} />
                      {/* eslint-disable-next-line @next/next/no-img-element -- decoration, sized in CSS */}
                      <img className="rz-answer__photo" src={`/plan/${i + 1}.webp`} alt="" loading="lazy" decoding="async" />
                    </picture>
                    {!isOpen && (
                      <h3 className="rz-answer__closed">
                        <button
                          type="button"
                          data-testid={`step-${step.key}`}
                          aria-expanded={false}
                          aria-controls={`answer-${step.key}`}
                          onClick={() => show(i)}
                        >
                          <span className="rz-answer__num" aria-hidden>
                            {i + 1}
                          </span>
                          <span className="rz-answer__label">
                            <span className="rz-answer__name">{title}</span>
                            {chosen.length > 0 ? (
                              <span className="rz-answer__chosen">
                                <span>
                                  {chosen[0].label}
                                  {chosen.length > 1 && <bdi> +{chosen.length - 1}</bdi>}
                                </span>
                                <span className="rz-tick" data-on>
                                  <Tick />
                                </span>
                              </span>
                            ) : (
                              step.optional && (
                                <span className="rz-answer__optional">{t(lang, 'plan.hint.optional')}</span>
                              )
                            )}
                          </span>
                        </button>
                      </h3>
                    )}
                    <div
                      id={`answer-${step.key}`}
                      role="group"
                      aria-labelledby={`answer-${step.key}-title`}
                      className="rz-answer__body"
                      inert={!isOpen}
                    >
                      <div>
                        <h3
                          id={`answer-${step.key}-title`}
                          ref={(el) => {
                            titles.current[i] = el;
                          }}
                          tabIndex={-1}
                          className="rz-answer__title"
                        >
                          {title}
                        </h3>
                        <p className="rz-answer__hint">
                          {t(lang, `plan.hint.${step.key}`)}
                          {step.optional && ` · ${t(lang, 'plan.hint.optional')}`}
                        </p>
                      </div>
                      <div
                        className="rz-answer__options"
                        data-single={step.single || undefined}
                        style={{ '--rows': Math.ceil(step.options.length / 2) } as CSSProperties}
                      >
                        {step.options.map((o) => {
                          const on = step.selected.includes(o.key);
                          return (
                            <button
                              key={o.key}
                              type="button"
                              data-testid={`${step.key === 'sector' ? 'sector' : 'chip'}-${o.key}`}
                              aria-pressed={on}
                              onClick={() => toggle(step, i, o.key)}
                              className="rz-option"
                            >
                              <span className="rz-tick" data-on={on || undefined}>
                                {on && <Tick />}
                              </span>
                              <span>{o.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="rz-answer__foot">
                        <p aria-live="polite">{chosen.length > 0 && pickedLabel(lang, step.key, chosen.length)}</p>
                        {next && (
                          <button
                            type="button"
                            data-testid={`next-${step.key}`}
                            onClick={() => show(i + 1)}
                            className="rz-answer__next"
                          >
                            {t(lang, 'plan.next').replace('{step}', t(lang, `plan.step.${next.key}`))}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rz-answers__foot">{children}</div>
      </div>
    </section>
  );
}
