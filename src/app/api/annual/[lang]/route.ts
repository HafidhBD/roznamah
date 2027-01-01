import { open, type FileHandle } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { NextResponse } from 'next/server';
import { annualFileName, annualPath, isAnnualLang } from '@/lib/annual';

type Context = { params: Promise<{ lang: string }> };
type Found = { file: FileHandle; headers: Record<string, string> };

/** Opened before its size is read, so a file the worker replaces meanwhile is still sent whole. */
async function find({ params }: Context): Promise<Found | null> {
  const { lang } = await params;
  if (!isAnnualLang(lang)) return null;
  const file = await open(annualPath(lang)).catch(() => null);
  if (!file) return null;
  const { size } = await file.stat();
  const headers = {
    'content-type': 'application/pdf',
    'content-length': String(size),
    'content-disposition': `attachment; filename="waves-calendar-${lang}.pdf"; filename*=UTF-8''${encodeURIComponent(annualFileName(lang))}`,
    'cache-control': 'no-cache',
    'x-content-type-options': 'nosniff',
  };
  return { file, headers };
}
const notFound = () => NextResponse.json({ error: 'not_found' }, { status: 404 });

/** GET /api/annual/:lang — the ready-made annual calendar, for everyone. */
export async function GET(_req: Request, ctx: Context) {
  const found = await find(ctx);
  if (!found) return notFound();
  const body = Readable.toWeb(found.file.createReadStream()) as ReadableStream<Uint8Array>;
  return new Response(body, { headers: found.headers });
}

export async function HEAD(_req: Request, ctx: Context) {
  const found = await find(ctx);
  if (!found) return notFound();
  await found.file.close();
  return new Response(null, { headers: found.headers });
}
