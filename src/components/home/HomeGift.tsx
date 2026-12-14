import Link from 'next/link';
import { t, type Lang } from '@/i18n';
import { buttonClass } from '@/components/ui';

/** The closing band: once the calendar is planned, Waves gives it to you signed with your name. */
export function HomeGift({ lang, year }: { lang: Lang; year: number }) {
  return (
    <section
      data-testid="home-gift"
      aria-labelledby="gift-title"
      className="flex flex-col items-center gap-3 rounded-2xl bg-brand-soft px-6 py-12 text-center md:px-12 md:py-16"
    >
      <p className="text-[15px] font-medium text-muted md:text-[17px]">{t(lang, 'home.gift.lead')}</p>
      <h2
        id="gift-title"
        className="max-w-[22ch] font-display text-balance text-[28px] leading-[1.25] font-bold text-brand md:text-[36px]"
      >
        {t(lang, 'home.gift.title')}
      </h2>
      <p className="text-[17px] text-ink md:text-[19px]">{t(lang, 'home.gift.sub').replace('{year}', String(year))}</p>
      <Link href="/studio" data-testid="gift-cta" className={`${buttonClass('primary', 'md')} mt-4`}>
        {t(lang, 'home.gift.cta')}
      </Link>
    </section>
  );
}
