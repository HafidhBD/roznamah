import { describe, expect, it } from 'vitest';
import { reachableOrigin, safeMessage } from '@/lib/render/pdf';

const resolve = async () => ({ address: '172.18.0.4' });

describe('the address the PDF renderer opens', () => {
  it('replaces an internal name, which Chromium may insist on opening over https', async () => {
    expect(await reachableOrigin('http://app:3000', resolve)).toBe('http://172.18.0.4:3000');
  });

  it('leaves public, local and numeric origins alone', async () => {
    for (const base of ['https://calendar.waves.sa', 'http://localhost:3000', 'http://127.0.0.1:3400']) {
      expect(await reachableOrigin(base, resolve)).toBe(base);
    }
  });

  it('keeps the render secret out of errors', () => {
    const err = new Error('page.goto: net::ERR at http://app:3000/print/1?format=x&key=s3cret\nCall log');
    expect(safeMessage(err)).toBe('page.goto: net::ERR at http://app:3000/print/1?format=x&key=***\nCall log');
  });
});
