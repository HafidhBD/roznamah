import { t, type Lang } from '@/i18n/core';
import { ContactIcon, type ContactKind } from './ContactIcon';

/** Waves' own accounts and site, as linked from waves.sa, printed beside its logo on every page. */
export const WAVES_ACCOUNTS: { kind: ContactKind; value: string }[] = [
  { kind: 'x', value: '@waves_pro' },
  { kind: 'instagram', value: '@waves.pro' },
  { kind: 'tiktok', value: '@waves_pro' },
  { kind: 'website', value: 'waves.sa' },
  { kind: 'linkedin', value: 'Waves Marketing Solutions' },
];

/**
 * The signature: «تصميم وإعداد» over the Waves logo, with Waves' accounts to its left. Every template prints it at
 * the foot of every page; it takes no props that could hide it (only the document language and a tone for
 * dark/light footers).
 */
export function WavesStamp({ lang, onPhoto = false }: { lang: Lang; onPhoto?: boolean }) {
  return (
    <div className={onPhoto ? 'rz-sign rz-sign--on-photo' : 'rz-sign'} dir="ltr" data-waves-sign>
      <ul className="rz-accounts" data-waves-accounts>
        {WAVES_ACCOUNTS.map(({ kind, value }) => (
          <li key={kind} className="rz-account" data-account={kind}>
            <ContactIcon kind={kind} className="rz-account-icon" />
            <span>{value}</span>
          </li>
        ))}
      </ul>
      <div data-waves-stamp className="rz-stamp" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <span className="rz-stamp-text">{t(lang, 'doc.stamp')}</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="rz-stamp-logo"
          src={onPhoto ? '/brand/waves-white.png' : '/brand/waves.png'}
          alt={t(lang, 'doc.stamp.alt')}
        />
      </div>
    </div>
  );
}
