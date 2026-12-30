'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { t, type Lang } from '@/i18n/core';
import { AnswerIcon } from './icons';

export type StepKey = 'sector' | 'field' | 'audience' | 'use';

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
  /** The start month and the «suggest» action, under the questions. */
  children: ReactNode;
};

/** After a single choice the next question opens by itself, once the tick has been seen. */
const ADVANCE_MS = 380;

/** The four questions as one ruled list: one is open and holds its options, the others show their answer. */
export function Questions({ lang, steps, children }: Props) {
  const firstOpen = steps.findIndex((s) => !s.selected.length);
  const [open, setOpen] = useState(Math.max(0, firstOpen));
  const titles = useRef<(HTMLHeadingElement | null)[]>([]);
  const moved = useRef(false);
  /** The question that opens next by itself, after a single choice; null when none is due. */
  const [due, setDue] = useState<number | null>(null);

  const show = (i: number) => {
    moved.current = true;
    setDue(null);
    setOpen(i);
  };
  useEffect(() => {
    if (due === null) return;
    const timer = setTimeout(() => show(due), ADVANCE_MS);
    // Whatever the visitor does next (another answer, «suggest») wins over the question opening by itself.
    const stop = () => setDue(null);
    document.addEventListener('pointerdown', stop);
    document.addEventListener('keydown', stop);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', stop);
      document.removeEventListener('keydown', stop);
    };
  }, [due]);

  // The control that opened a question is gone once it opens, so focus goes to the question's title.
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
    <div className="rz-ask">
      <h2 id="plan-title" className="rz-ask__title">
        {heading.slice(0, lastWord)}
        <span className="rz-long-kaf">{heading.slice(lastWord)}</span>
      </h2>

      {steps.map((step, i) => {
        const isOpen = i === open;
        const title = t(lang, `plan.step.${step.key}`);
        const chosen = step.options.filter((o) => step.selected.includes(o.key)).map((o) => o.label);
        return (
          <div
            key={step.key}
            className="rz-question"
            data-open={isOpen || undefined}
            data-testid={`answer-${step.key}`}
          >
            {!isOpen && (
              <h3>
                <button
                  type="button"
                  data-testid={`step-${step.key}`}
                  aria-expanded={false}
                  aria-controls={`answer-${step.key}`}
                  onClick={() => show(i)}
                  className="rz-question__closed"
                >
                  <span className="rz-question__text" data-answered={chosen.length > 0 || undefined}>
                    <span className="rz-question__name">{title}</span>{' '}
                    {chosen.length > 0 ? (
                      <span className="rz-question__answer">{chosen.join(lang === 'ar' ? '، ' : ', ')}</span>
                    ) : (
                      step.optional && <span className="rz-question__optional">{t(lang, 'plan.hint.optional')}</span>
                    )}
                  </span>{' '}
                  <span className="rz-question__change">
                    {t(lang, chosen.length > 0 ? 'plan.change' : 'plan.choose')}
                  </span>
                </button>
              </h3>
            )}
            <div
              id={`answer-${step.key}`}
              role="group"
              aria-labelledby={`answer-${step.key}-title`}
              className="rz-question__body"
              inert={!isOpen}
            >
              <h3
                id={`answer-${step.key}-title`}
                ref={(el) => {
                  titles.current[i] = el;
                }}
                tabIndex={-1}
                className="rz-question__title"
              >
                {title}
              </h3>
              <p className="rz-question__hint">
                {t(lang, `plan.hint.${step.key}`)}
                {step.optional && ` · ${t(lang, 'plan.hint.optional')}`}
              </p>
              <div
                className="rz-question__options"
                style={{ '--rows': Math.ceil(step.options.length / 2) } as CSSProperties}
              >
                {step.options.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    data-testid={`${step.key === 'sector' ? 'sector' : 'chip'}-${o.key}`}
                    aria-pressed={step.selected.includes(o.key)}
                    onClick={() => toggle(step, i, o.key)}
                    className="rz-option"
                  >
                    <AnswerIcon step={step.key} term={o.key} />
                    <span>{o.label}</span>
                    <svg viewBox="0 0 24 24" className="rz-option__tick" aria-hidden>
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      <div className="rz-ask__foot">{children}</div>
    </div>
  );
}
