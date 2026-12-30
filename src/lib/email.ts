/**
 * Outgoing email. Every message goes through one driver (src/lib/mail/env.ts):
 * - `graph`: Microsoft 365 via Microsoft Graph sendMail (app-only token; MS_TENANT_ID, MS_CLIENT_ID,
 *   MS_CLIENT_SECRET, sender MAIL_GRAPH_SENDER or the address in EMAIL_FROM). Graph sends as that
 *   mailbox, so the display name recipients see is the mailbox's own, not the name in EMAIL_FROM.
 * - `resend`: RESEND_API_KEY, From = EMAIL_FROM.
 * - `memory` (MAIL_DRIVER=memory or EMAIL_TRANSPORT=memory): an in-process outbox (tests / e2e, read via
 *   GET /api/test/outbox); never in production.
 * Without any driver outside production, messages are logged to the console so local dev still works.
 */
import { createHash } from 'node:crypto';
import { Resend } from 'resend';
import { t, type Lang } from '@/i18n/core';
import type { FormatRequest, LeadRow } from '@/db/schema';
import { GraphMailClient } from '@/lib/mail/graph-mail';
import {
  graphBaseUrls,
  graphCreds,
  graphSender,
  mailDriver,
  memoryRequested,
  missingGraphCreds,
  saveToSent,
} from '@/lib/mail/env';

export type OutgoingEmail = { from: string; to: string[]; subject: string; html: string; text: string };
export type SentEmail = OutgoingEmail & { at: string };

const globalForEmail = globalThis as unknown as {
  __roznamahOutbox?: SentEmail[];
  __roznamahResend?: { key: string; client: Resend };
  __roznamahGraph?: { key: string; client: GraphMailClient };
};
/** In-memory outbox (one per server process; shared across route bundles via globalThis). */
export const outbox: SentEmail[] = (globalForEmail.__roznamahOutbox ??= []);

/** In-memory transport; never in production, whatever MAIL_DRIVER / EMAIL_TRANSPORT say. */
export const memoryTransport = () => mailDriver() === 'memory';

/** Removes control characters (C0 incl. CR/LF and tab, DEL, C1). */
export const stripControl = (s: string) => s.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
/** GET /api/test/outbox exists only for tests / memory transport, never in production. */
export const outboxExposed = () =>
  process.env.NODE_ENV !== 'production' && (process.env.NODE_ENV === 'test' || memoryTransport());

const appUrl = () => (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
/** Sender address. Required in production: never send from a placeholder. */
export function emailFrom(): string {
  const v = process.env.EMAIL_FROM?.trim();
  if (v) return v;
  if (process.env.NODE_ENV === 'production') throw new Error('EMAIL_FROM is not set');
  return 'Roznamah <no-reply@example.com>';
}

/** The Graph client for the current env, reused (with its cached token) while the config is unchanged. */
function graphClient(): GraphMailClient {
  const creds = graphCreds();
  if (!creds) throw new Error(`MAIL_DRIVER=graph needs ${missingGraphCreds().join(', ')}`);
  const sender = graphSender();
  if (!sender) throw new Error('MAIL_DRIVER=graph needs MAIL_GRAPH_SENDER (or an address in EMAIL_FROM)');
  const cfg = { ...creds, sender, saveToSentItems: saveToSent(), ...graphBaseUrls() };
  // Hash so the secret is not kept as a readable cache key.
  const key = createHash('sha256').update(JSON.stringify(cfg)).digest('hex');
  const cached = globalForEmail.__roznamahGraph;
  if (cached?.key === key) return cached.client;
  const client = new GraphMailClient(cfg);
  globalForEmail.__roznamahGraph = { key, client };
  return client;
}

function resendClient(): Resend {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) throw new Error('RESEND_API_KEY is not set');
  const cached = globalForEmail.__roznamahResend;
  if (cached?.key === key) return cached.client;
  const client = new Resend(key);
  globalForEmail.__roznamahResend = { key, client };
  return client;
}

export async function sendEmail(msg: Omit<OutgoingEmail, 'from'>): Promise<void> {
  const email: OutgoingEmail = { from: emailFrom(), ...msg, subject: stripControl(msg.subject) };
  if (memoryRequested() && process.env.NODE_ENV === 'production') {
    console.warn('[email] memory transport (MAIL_DRIVER / EMAIL_TRANSPORT) is ignored in production');
  }
  const driver = mailDriver();
  if (driver === 'memory') {
    outbox.push({ ...email, at: new Date().toISOString() });
    return;
  }
  if (driver === 'graph') {
    await graphClient().send({ to: email.to, subject: email.subject, html: email.html, text: email.text });
    return;
  }
  if (driver === 'resend') {
    const { error } = await resendClient().emails.send(email);
    if (error) throw new Error(`resend: ${error.name}: ${error.message}`);
    return;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'no email driver: set MS_TENANT_ID, MS_CLIENT_ID and MS_CLIENT_SECRET (Microsoft 365), or RESEND_API_KEY',
    );
  }
  console.info(`[email] (no email driver) to=${email.to.join(',')} subject=${email.subject}\n${email.text}`);
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const fill = (template: string, vars: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);

/** Waves email palette (DESIGN.md tokens; email clients get literal values, not CSS variables). */
const C = {
  page: '#faf9fb',
  card: '#ffffff',
  line: '#e9e5ef',
  ink: '#1a1523',
  muted: '#5e5670',
  brand: '#662d91',
  link: '#1f6fa8',
} as const;
const BODY_FONT = "'IBM Plex Sans Arabic','Segoe UI',Tahoma,Geneva,sans-serif";
const HEADING_FONT = `'Readex Pro',${BODY_FONT}`;

type EmailLayout = {
  lang: Lang;
  title: string;
  /** Hidden inbox preview line. */
  preheader: string;
  heading: string;
  /** Paragraphs of plain text (escaped here). */
  paragraphs: string[];
  button?: { label: string; href: string };
  /** Small print under the button, plain text. */
  note?: string;
  /** Show the raw link under the button for clients that block it. */
  fallback?: { label: string; href: string };
  /** Raw HTML rows inserted after the paragraphs (already escaped by the caller). */
  extra?: string;
};

/**
 * One table-based layout for every email (client safe: no flex, no CSS variables, a table-cell
 * button Outlook renders). White card on a quiet page, the Waves logo, one purple action.
 */
function emailLayout(o: EmailLayout): string {
  const e = escapeHtml;
  const dir = o.lang === 'ar' ? 'rtl' : 'ltr';
  const align = o.lang === 'ar' ? 'right' : 'left';
  const site = appUrl();
  const p = (text: string, pad = '16px 40px 0') =>
    `<tr><td style="padding:${pad};font-size:16px;line-height:1.8;color:${C.muted};">${e(text)}</td></tr>`;
  const button = o.button
    ? `<tr><td style="padding:28px 40px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${C.brand}" style="border-radius:8px;background:${C.brand};">
<a href="${e(o.button.href)}" style="display:inline-block;padding:14px 28px;font-family:${BODY_FONT};font-size:16px;font-weight:600;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:8px;">${e(o.button.label)}</a>
</td></tr></table></td></tr>`
    : '';
  const note = o.note
    ? `<tr><td style="padding:16px 40px 0;font-size:14px;line-height:1.7;color:${C.muted};">${e(o.note)}</td></tr>`
    : '';
  const fallback = o.fallback
    ? `<tr><td style="padding:24px 40px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid ${C.line};padding-top:20px;font-size:13px;line-height:1.7;color:${C.muted};">${e(o.fallback.label)}<br><a href="${e(o.fallback.href)}" dir="ltr" style="color:${C.link};word-break:break-all;">${e(o.fallback.href)}</a></td></tr></table></td></tr>`
    : '';
  return `<!doctype html>
<html lang="${o.lang}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${e(o.title)}</title></head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${e(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page};">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="${dir}" style="max-width:560px;font-family:${BODY_FONT};text-align:${align};">
<tr><td style="background:${C.card};border:1px solid ${C.line};border-radius:16px;padding:0 0 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="padding:32px 40px 0;"><img src="${e(site)}/brand/waves-small.png" alt="Waves" height="28" style="height:28px;width:auto;border:0;display:block;"></td></tr>
<tr><td style="padding:32px 40px 0;"><h1 style="margin:0;font-family:${HEADING_FONT};font-size:24px;line-height:1.4;font-weight:700;color:${C.ink};">${e(o.heading)}</h1></td></tr>
${o.paragraphs.map((t, i) => p(t, i === 0 ? '12px 40px 0' : undefined)).join('\n')}
${o.extra ?? ''}${button}
${note}
${fallback}
</table>
</td></tr>
<tr><td align="center" style="padding:24px 16px 0;font-size:12px;line-height:1.8;color:${C.muted};">${e(t(o.lang, 'email.download.footer'))}<br><a href="${e(site)}/privacy" style="color:${C.muted};text-decoration:underline;">${e(t(o.lang, 'footer.privacy'))}</a></td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** Anything a mail client would turn into a link: a URL, an email address, a domain. */
const LINKISH = /\/\/|\\|@|www\.|\.\p{L}{2,}/iu;
const MAX_NAME_IN_MAIL = 80;

/**
 * The organisation's name as the download email may show it. The form is public and the email leaves from the
 * company's own mailbox, so a name that carries a link or is as long as a message is replaced: the form cannot be
 * used to send strangers a link of someone's own under Waves' name.
 */
export function nameForEmail(lang: Lang, raw: string): string {
  const name = stripControl(raw).replace(/\s+/g, ' ').trim();
  return !name || name.length > MAX_NAME_IN_MAIL || LINKISH.test(name) ? t(lang, 'email.download.yourOrg') : name;
}

/** The download email: heading with the organisation, one button to the download page, validity note. */
export function downloadEmail(lang: Lang, link: string, rawOrgName: string) {
  const orgName = nameForEmail(lang, rawOrgName);
  const subject = fill(t(lang, 'email.download.subject'), { orgName });
  const heading = fill(t(lang, 'email.download.heading'), { orgName });
  const body = t(lang, 'email.download.body');
  const button = t(lang, 'email.download.button');
  const validity = t(lang, 'email.download.validity');
  const fallback = t(lang, 'email.download.fallback');
  const footer = t(lang, 'email.download.footer');
  const html = emailLayout({
    lang,
    title: subject,
    preheader: `${heading}. ${validity}`,
    heading,
    paragraphs: [body],
    button: { label: button, href: link },
    note: validity,
    fallback: { label: fallback, href: link },
  });
  const text = [heading, '', body, '', `${button}: ${link}`, '', validity, '', footer].join('\n');
  return { subject, html, text };
}

/** The admin magic-link email (Arabic: the panel is Arabic only). */
export function signInEmail(url: string) {
  const subject = t('ar', 'admin.email.subject');
  const body = t('ar', 'admin.email.body');
  const html = emailLayout({
    lang: 'ar',
    title: subject,
    preheader: body,
    heading: subject,
    paragraphs: [body],
    button: { label: t('ar', 'admin.email.cta'), href: url },
    fallback: { label: t('ar', 'email.download.fallback'), href: url },
  });
  return { subject, html, text: `${body}\n${url}` };
}

export async function sendDownloadEmail(to: string, lang: Lang, link: string, orgName: string): Promise<void> {
  await sendEmail({ to: [to], ...downloadEmail(lang, link, orgName) });
}

export type NewLead = Pick<LeadRow, 'email' | 'orgName' | 'sector' | 'fields' | 'phone'> & {
  formats: FormatRequest[];
};

/** Tells the Waves team about a new lead (LEAD_NOTIFY_EMAILS). Never throws: failures are logged. */
export async function notifyNewLead(lead: NewLead): Promise<void> {
  const to = (process.env.LEAD_NOTIFY_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!to.length) return;
  try {
    const formats = lead.formats.map((f) => f.kind === 'digital' ? 'Digital' : `${f.size}${f.bleed ? ' (bleed)' : ''}`).join(', ');
    const rows: [string, string][] = [
      ['Email', lead.email],
      ['Organization', lead.orgName],
      ['Sector', lead.sector ?? '-'],
      ['Fields', lead.fields.join(', ') || '-'],
      ['Phone', lead.phone ?? '-'],
      ['Formats', formats],
    ];
    await sendEmail({
      to,
      subject: `Roznamah lead: ${lead.orgName}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html: emailLayout({
        lang: 'en',
        title: `Roznamah lead: ${lead.orgName}`,
        preheader: `${lead.orgName} · ${formats}`,
        heading: `New lead: ${lead.orgName}`,
        paragraphs: [],
        extra: `<tr><td style="padding:20px 40px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;line-height:1.6;">${rows
          .map(
            ([k, v]) =>
              `<tr><th align="left" valign="top" style="padding:8px 16px 8px 0;border-top:1px solid ${C.line};font-weight:600;color:${C.muted};white-space:nowrap;">${k}</th><td dir="auto" style="padding:8px 0;border-top:1px solid ${C.line};color:${C.ink};">${escapeHtml(v)}</td></tr>`,
          )
          .join('')}</table></td></tr>`,
      }),
    });
  } catch (err) {
    console.error('[email] lead notification failed', err);
  }
}
