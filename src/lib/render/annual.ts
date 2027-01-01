/** Prints the annual calendar (see `@/lib/annual`) for the home page's download button. */
import { createHash } from 'node:crypto';
import { mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import type { Browser } from 'playwright';
import { ANNUAL_FORMAT, ANNUAL_LANGS, annualPath, annualPrintId, annualReady, annualSnapshot } from '@/lib/annual';
import { renderPdf } from '@/lib/render/pdf';

/** What each language's file was last printed from, in this process: a new release prints them all again. */
const printed = new Map<string, string>();

/** Prints the files whose calendar changed. The old file is served until the new one takes its place. */
export async function printAnnual(browser: () => Promise<Browser>): Promise<void> {
  for (const lang of ANNUAL_LANGS) {
    const print = createHash('sha256')
      .update(JSON.stringify(await annualSnapshot(lang)))
      .digest('hex');
    if (printed.get(lang) === print && (await annualReady(lang))) continue;
    const out = annualPath(lang);
    const part = `${out}.part`;
    const started = Date.now();
    await mkdir(path.dirname(out), { recursive: true });
    try {
      await renderPdf(annualPrintId(lang), ANNUAL_FORMAT, part, { browser: await browser() });
      await rename(part, out);
    } finally {
      await rm(part, { force: true });
    }
    printed.set(lang, print);
    console.info(`[worker] annual calendar (${lang}) in ${Date.now() - started} ms`);
  }
}
