import { ar } from './ar';
import { en } from './en';

export type Lang = 'ar' | 'en';
export type MessageKey = keyof typeof ar;

const messages: Record<Lang, Record<MessageKey, string>> = { ar, en };

export function t(lang: Lang, key: MessageKey): string {
  return messages[lang][key];
}

const FORMS: Record<Lang, Intl.LDMLPluralRule[]> = {
  ar: ['one', 'two', 'few', 'many'],
  en: ['one', 'other'],
};
const rules: Partial<Record<Lang, Intl.PluralRules>> = {};

/**
 * A message whose noun changes with its count, written «مناسبة واحدة|مناسبتان|{n} مناسبات|{n} مناسبة»
 * (one | two | 3–10 | 11 and more) in Arabic and "1 occasion|{n} occasions" in English.
 */
export function tn(lang: Lang, key: MessageKey, n: number): string {
  const forms = t(lang, key).split('|');
  const at = FORMS[lang].indexOf((rules[lang] ??= new Intl.PluralRules(lang)).select(n));
  return forms[at < 0 ? forms.length - 1 : Math.min(at, forms.length - 1)].replace('{n}', String(n));
}

/** The figure of a counted message set apart from its words; «مناسبتان في تقويمك» has no figure of its own. */
export function splitCount(text: string, n: number): [figure: string | null, rest: string] {
  const figure = String(n);
  return text.startsWith(`${figure} `) ? [figure, text.slice(figure.length + 1)] : [null, text];
}
