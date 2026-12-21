import type { Metadata } from 'next';
import { getLang, t, type MessageKey } from '@/i18n';
import { Container } from '@/components/ui';
import { Sheet } from '@/components/site/press';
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
    <Container>
      <Sheet className="mx-auto mt-2 max-w-[760px] px-5 py-9 sm:px-14 sm:py-14">
        <article className="flex flex-col gap-10" data-testid="privacy">
          <header className="flex flex-col gap-4 border-b border-line pb-8">
            <h1 className="font-display text-[34px] leading-tight font-bold text-ink sm:text-[40px]">
              {t(lang, 'privacy.title')}
            </h1>
            <p className="text-[17px] leading-[1.8] text-muted">{t(lang, 'privacy.intro')}</p>
          </header>
          {SECTIONS.map((s) => (
            <section key={s.title} className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold text-ink">{t(lang, s.title)}</h2>
              <p className="text-[17px] leading-[1.8] text-ink/85">{t(lang, s.body)}</p>
            </section>
          ))}
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-xl font-bold text-ink">{t(lang, 'privacy.delete.title')}</h2>
            <p className="text-[17px] leading-[1.8] text-ink/85">
              {t(lang, 'privacy.delete.body')}{' '}
              {email ? (
                <a
                  href={`mailto:${email}`}
                  dir="ltr"
                  className="rounded font-medium text-accent-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {email}
                </a>
              ) : (
                <span data-testid="privacy-email-unset" className="rounded bg-warning-soft px-1.5 py-0.5 text-warning">
                  {t(lang, 'privacy.delete.unset')}
                </span>
              )}
            </p>
          </section>
        </article>
      </Sheet>
    </Container>
  );
}
