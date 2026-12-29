import NextAuth from 'next-auth';
import Resend from 'next-auth/providers/resend';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { and, eq, gt } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/db/client';
import { accounts, sessions, users, verificationTokens } from '@/db/schema';
import { sendEmail, signInEmail } from '@/lib/email';
import { mailDriver } from '@/lib/mail/env';
import { allow } from '@/lib/rate-limit';

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdmin(email: string | null | undefined): boolean {
  return !!email && adminEmails().includes(email.trim().toLowerCase());
}

export const SESSION_COOKIES = ['authjs.session-token', '__Secure-authjs.session-token'] as const;

export type AdminSession = { user: { id: string; email: string; name: string | null }; expires: Date };

declare global {
  // Magic links captured instead of emailed (memory driver / no email driver, non-production only).
  var __roznamahMail: { to: string; url: string }[] | undefined;
}

/** The one origin links and CSRF checks are built from. APP_URL is required in production. */
export function appOrigin(): string {
  const raw = process.env.APP_URL;
  if (!raw) {
    if (process.env.NODE_ENV === 'production') throw new Error('APP_URL is not set');
    return 'http://localhost:3000';
  }
  return new URL(raw).origin;
}

if (process.env.APP_URL || process.env.NODE_ENV !== 'production') process.env.AUTH_URL = appOrigin();

/** A sign-in link works once and for this long; a session lasts a week. */
export const LINK_MAX_AGE = 30 * 60;
const SESSION_MAX_AGE = 7 * 24 * 60 * 60;
/** Links one admin mailbox can be sent per hour, from any source, so it cannot be flooded.
 *  More than one address may ask for (allowSignIn), so no single visitor can use it up and lock the admin out. */
const LINKS_PER_HOUR = 60;

async function sendVerificationRequest({ identifier, url: rawUrl }: { identifier: string; url: string }) {
  // Never trust the origin the request arrived with (Host / X-Forwarded-Host): keep path+query only.
  const parsed = new URL(rawUrl);
  const url = `${appOrigin()}${parsed.pathname}${parsed.search}`;
  if (!allow(`link:${identifier.toLowerCase()}`, LINKS_PER_HOUR, 60 * 60_000)) {
    console.warn('[auth] sign-in link not sent: too many requested in the last hour');
    return; // the page answers as if it was sent
  }
  const dev = process.env.NODE_ENV !== 'production';
  const driver = mailDriver();
  if (dev && (driver === 'memory' || driver === null)) {
    (globalThis.__roznamahMail ??= []).push({ to: identifier, url });
    console.log(`[auth] magic link for ${identifier}: ${url}`);
    return;
  }
  // Same driver as every other mail (Microsoft Graph or Resend); throws in production when none is set.
  await sendEmail({ to: [identifier], ...signInEmail(url) });
}

export const { handlers, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: 'database', maxAge: SESSION_MAX_AGE },
  trustHost: true,
  // Auth.js's Resend provider is only the email-provider shell (id 'resend' keeps the existing
  // /api/auth/{signin,callback}/resend URLs): sendVerificationRequest replaces its Resend call, so the
  // apiKey below is never used and sign-in works with any driver, Microsoft Graph included.
  providers: [Resend({ apiKey: 'unused', from: process.env.EMAIL_FROM, maxAge: LINK_MAX_AGE, sendVerificationRequest })],
  pages: { signIn: '/admin/sign-in', verifyRequest: '/admin/sign-in?sent=1', error: '/admin/sign-in?error=1' },
  callbacks: {
    // Runs before any user/account row is created: non-admins never get one.
    // Non-admins get the same verify-request redirect as admins (no token, no mail) so membership is not revealed.
    signIn: ({ user }) =>
      isAdmin(user.email) ? true : `${appOrigin()}/api/auth/verify-request?provider=resend&type=email`,
  },
});

function cookieFromRequest(req: Request): string | undefined {
  const header = req.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if ((SESSION_COOKIES as readonly string[]).includes(name)) {
      try {
        return decodeURIComponent(rest.join('='));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

async function cookieFromStore(): Promise<string | undefined> {
  const store = await cookies();
  for (const name of SESSION_COOKIES) {
    const v = store.get(name)?.value;
    if (v) return v;
  }
  return undefined;
}

/** The session of a signed-in admin, or null. Re-checks ADMIN_EMAILS on every call. */
export async function getAdminSession(req?: Request): Promise<AdminSession | null> {
  const token = req ? cookieFromRequest(req) : await cookieFromStore();
  if (!token) return null;
  const [row] = await db
    .select({ id: users.id, email: users.email, name: users.name, expires: sessions.expires })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.sessionToken, token), gt(sessions.expires, new Date())));
  if (!row || !isAdmin(row.email)) return null;
  return { user: { id: row.id, email: row.email!, name: row.name }, expires: row.expires };
}

export async function requireAdmin(req?: Request): Promise<AdminSession> {
  const session = await getAdminSession(req);
  if (!session) {
    throw new Response(JSON.stringify({ error: 'forbidden' }), {
      status: 403,
      headers: { 'content-type': 'application/json' },
    });
  }
  return session;
}

function mutationGuard(req: Request): Response | null {
  if (req.method === 'GET' || req.method === 'HEAD') return null;
  const origin = req.headers.get('origin');
  if (origin && origin !== appOrigin()) return Response.json({ error: 'bad_origin' }, { status: 403 });
  if (
    req.method !== 'DELETE' &&
    !(req.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')
  ) {
    return Response.json({ error: 'unsupported_media_type' }, { status: 415 });
  }
  return null;
}

/** Wraps an admin route handler: turns a thrown 403 Response into the response. */
export function adminRoute<A extends unknown[]>(
  handler: (req: Request, ...args: A) => Promise<Response>,
): (req: Request, ...args: A) => Promise<Response> {
  return async (req, ...args) => {
    try {
      await requireAdmin(req);
      const guard = mutationGuard(req);
      if (guard) return guard;
      return await handler(req, ...args);
    } catch (e) {
      if (e instanceof Response) return e;
      throw e;
    }
  };
}

/** For admin pages: redirect to sign-in unless an admin session exists (layouts alone are not re-run on soft navigation). */
export async function requirePageAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect('/admin/sign-in');
  return session;
}
