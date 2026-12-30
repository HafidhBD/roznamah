import { t, tn, type Lang } from '@/i18n/core';

export type StepKey = 'sector' | 'field' | 'audience' | 'use';

/** «اخترت مجالين», "You picked 3 fields": the count in words, in the noun form its number takes. */
export const pickedLabel = (lang: Lang, step: StepKey, n: number): string =>
  t(lang, 'plan.picked').replace('{x}', tn(lang, `plan.picked.${step}`, n));
