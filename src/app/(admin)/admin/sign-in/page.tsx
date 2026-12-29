import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import { signIn } from '@/lib/auth';
import { clientIp } from '@/lib/client-ip';
import { allowSignIn } from '@/lib/rate-limit';
import { t } from '@/i18n/core';
import { Alert, buttonClass, cx, inputClass } from '@/components/ui';
import { AdminBrand } from '@/components/admin/AdminBrand';

async function requestLink(formData: FormData) {
  'use server';
  const email = String(formData.get('email') ?? '').trim();
  const callbackUrl = String(formData.get('callbackUrl') ?? '/admin');
  const redirectTo = callbackUrl.startsWith('/admin') ? callbackUrl : '/admin';
  const ip = clientIp({ headers: await headers() });
  if (process.env.NODE_ENV === 'production' && !allowSignIn(ip)) redirect('/admin/sign-in?error=1');
  try {
    // Same answer for admins and non-admins, so the page never reveals who is authorized.
    await signIn('resend', { email, redirectTo, redirect: false });
  } catch (e) {
    // Refused (not an admin) looks exactly like success; only real failures show an error.
    if (!(e instanceof AuthError && e.type === 'AccessDenied')) redirect('/admin/sign-in?error=1');
  }
  redirect('/admin/sign-in?sent=1');
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string; callbackUrl?: string }>;
}) {
  const { sent, error, callbackUrl } = await searchParams;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-bg-subtle px-4 py-12">
      <AdminBrand />
      <div className="w-full max-w-[400px] rounded-2xl border border-line bg-surface p-6 shadow-raised sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">{t('ar', 'admin.signin.title')}</h1>
        {sent ? (
          <div
            data-testid="signin-sent"
            className="mt-5 flex items-start gap-3 rounded-lg bg-success-soft p-4 text-[15px] leading-relaxed text-ink"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="mt-0.5 size-5 shrink-0 text-success"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
            </svg>
            <p>{t('ar', 'admin.signin.sent')}</p>
          </div>
        ) : (
          <form action={requestLink} className="mt-2 flex flex-col gap-5">
            <p className="text-[15px] leading-relaxed text-muted">{t('ar', 'admin.signin.hint')}</p>
            {error ? <Alert tone="danger">{t('ar', 'admin.signin.error')}</Alert> : null}
            <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/admin'} />
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              {t('ar', 'admin.signin.email')}
              <input type="email" name="email" required dir="ltr" autoComplete="email" className={inputClass} />
            </label>
            <button type="submit" className={cx(buttonClass('primary', 'md'), 'w-full')}>
              {t('ar', 'admin.signin.submit')}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
