import { t, type Lang } from '@/i18n/core';
import { ContactIcon, type ContactKind } from './ContactIcon';

/** Waves' own accounts and site, as linked from waves.sa and written as in its printed calendars. */
export const WAVES_ACCOUNTS: { kind: ContactKind; value: string }[] = [
  { kind: 'x', value: 'waves_pro' },
  { kind: 'instagram', value: 'waves.pro' },
  { kind: 'website', value: 'www.waves.sa' },
];

/** The accounts of Waves, in one row. They stand on every page beside or across from the stamp. */
export function WavesAccounts() {
  return (
    <ul className="rz-accounts" dir="ltr" data-waves-accounts>
      {WAVES_ACCOUNTS.map(({ kind, value }) => (
        <li key={kind} className="rz-account">
          <ContactIcon kind={kind} />
          <span>{value}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * «تصميم وإعداد» over the Waves logo. Every template prints it at the foot of every page; it takes no props that
 * could hide it (only the document language and a tone for photo pages).
 */
export function WavesStamp({ lang, onPhoto = false }: { lang: Lang; onPhoto?: boolean }) {
  return (
    <div
      data-waves-stamp
      className={onPhoto ? 'rz-stamp rz-stamp--on-photo' : 'rz-stamp'}
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <span className="rz-stamp-text">{t(lang, 'doc.stamp')}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="rz-stamp-logo"
        src={onPhoto ? '/brand/waves-white.png' : '/brand/waves.png'}
        alt={t(lang, 'doc.stamp.alt')}
      />
    </div>
  );
}

/** Both together, for the footers of the templates on white. */
export function WavesSign({ lang }: { lang: Lang }) {
  return (
    <div className="rz-sign" dir="ltr">
      <WavesAccounts />
      <WavesStamp lang={lang} />
    </div>
  );
}
