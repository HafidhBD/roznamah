import type { Metadata } from 'next';
import { getLang, t, type MessageKey } from '@/i18n';
import { Container } from '@/components/ui';
import { privacyContact } from '@/lib/config-check';

export async function generateMetadata(): Promise<Metadata> {
  return { title: t(await getLang(), 'privacy.title') };
}

const SECTIONS: { title: MessageKey; body: MessageKey }[] = [
  { title: 'privacy.collect.title', body: 'privacy.collect.body' },
  { title: 'privacy.why.title', body: 'privacy.why.body' },
  { title: 'privacy.retention.title', body: 'privacy.retention.body' },
];

export default async function Page() {
  const lang = await getLang();
  // Where deletion requests go (set PRIVACY_EMAIL in production); never a made-up address.
  const email = privacyContact();
  return (
    <article data-testid="privacy" className="pb-16">
      <header className="rz-band">
        <Container size="narrow" className="flex flex-col gap-4 py-10 md:py-14">
          <h1 className="font-display text-[40px] leading-[1.1] font-black text-white md:text-[56px]">
            {t(lang, 'privacy.title')}
          </h1>
          <p className="text-[17px] leading-[1.8] text-on-brand-muted">{t(lang, 'privacy.intro')}</p>
        </Container>
      </header>
      <Container size="narrow" className="flex flex-col pt-4">
        {SECTIONS.map((s) => (
          <section key={s.title} className="flex flex-col gap-3 border-b border-line py-8">
            <h2 className="font-display text-2xl font-extrabold text-ink">{t(lang, s.title)}</h2>
            <p className="text-[17px] leading-[1.9] text-ink/85">{t(lang, s.body)}</p>
          </section>
        ))}
        <section className="flex flex-col gap-3 py-8">
          <h2 className="font-display text-2xl font-extrabold text-ink">{t(lang, 'privacy.delete.title')}</h2>
          <p className="text-[17px] leading-[1.9] text-ink/85">
            {t(lang, 'privacy.delete.body')}{' '}
            {email ? (
              <a
                href={`mailto:${email}`}
                dir="ltr"
                className="rounded-tag font-medium text-brand underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {email}
              </a>
            ) : (
              <span
                data-testid="privacy-email-unset"
                className="rounded-tag bg-warning-soft px-1.5 py-0.5 text-warning"
              >
                {t(lang, 'privacy.delete.unset')}
              </span>
            )}
          </p>
        </section>
      </Container>
    </article>
  );
}
