import { t, type Lang } from '@/i18n/core';

export type StepKey = 'sector' | 'field' | 'audience' | 'use';

const FORMS: Record<Lang, Intl.LDMLPluralRule[]> = {
  ar: ['one', 'two', 'few', 'many'],
  en: ['one', 'other'],
};

/** «اخترت مجالين», "You picked 3 fields": the count in words, in the noun form its number takes. */
export function pickedLabel(lang: Lang, step: StepKey, n: number): string {
  const forms = t(lang, `plan.picked.${step}`).split('|');
  const at = FORMS[lang].indexOf(new Intl.PluralRules(lang).select(n));
  const form = forms[at < 0 ? forms.length - 1 : Math.min(at, forms.length - 1)];
  return t(lang, 'plan.picked').replace('{x}', form.replace('{n}', String(n)));
}
