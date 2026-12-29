import { t, type Lang } from '@/i18n/core';

/**
 * The signature: «تصميم وإعداد», then the Waves logo under it. Every template prints it at the foot of
 * every page; it takes no props that could hide it (only the document language and a tone for dark/light footers).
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
