import Link from 'next/link';
import { buttonClass, Container } from '@/components/ui';
import { getLang, t } from '@/i18n';

export default async function NotFound() {
  const lang = await getLang();
  return (
    <section className="rz-band" data-testid="not-found">
      <Container size="narrow" className="flex min-h-[60vh] flex-col items-start justify-center gap-5 py-16">
        <h1 className="font-display text-[36px] leading-[1.15] font-light text-white md:text-[52px]">
          {t(lang, 'notFound.title')}
        </h1>
        <p className="text-[17px] leading-[1.8] text-on-brand-muted">{t(lang, 'notFound.body')}</p>
        <Link href="/" className={buttonClass('inverse', 'lg')}>
          {t(lang, 'notFound.cta')}
        </Link>
      </Container>
    </section>
  );
}
