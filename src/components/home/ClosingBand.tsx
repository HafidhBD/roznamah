import Link from 'next/link';
import { t, type Lang } from '@/i18n';

/**
 * The closing band, from the approved footer artwork (public/band): the invitation at the start, the printed
 * wall calendar in the middle, and the marks at the end, over the hero's photographs sunk into plum. The text
 * and the button are live, so both languages, zoom and screen readers get them.
 */
export function ClosingBand({ lang }: { lang: Lang }) {
  return (
    <section data-testid="closing-band" aria-labelledby="band-title" className="rz-closing">
      <div className="rz-closing__inner">
        <div className="rz-closing__text">
          <h2 id="band-title">{t(lang, 'home.band.title')}</h2>
          <p>{t(lang, 'home.band.body')}</p>
          <Link href="#plan" className="rz-glass-btn">
            {t(lang, 'plan.hero.cta')}
          </Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static artwork, intrinsic size known */}
        <img
          className="rz-closing__mockup"
          src="/band/wall-mockup.webp"
          srcSet="/band/wall-mockup-800.webp 800w, /band/wall-mockup.webp 1140w"
          sizes="(max-width: 63.99rem) 440px, 34vw"
          alt={t(lang, 'home.band.mockup')}
          width={1140}
          height={862}
          loading="lazy"
        />
        <div className="rz-closing__marks">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="rz-closing__gptw"
            src="/band/gptw.png"
            alt="Great Place To Work"
            width={194}
            height={194}
            loading="lazy"
          />
          <div className="rz-closing__logos">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/band/alhay.png" alt={t(lang, 'plan.hero.logoAlt')} width={263} height={134} loading="lazy" />
            <span aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/band/waves.png" alt={t(lang, 'footer.wavesLogo')} width={363} height={134} loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}
