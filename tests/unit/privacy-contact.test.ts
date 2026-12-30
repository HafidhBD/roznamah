import { describe, expect, it } from 'vitest';
import { privacyContact } from '@/lib/config-check';

describe('privacyContact', () => {
  it('returns the configured address', () => {
    expect(privacyContact({ PRIVACY_EMAIL: ' privacy@waves.sa ' })).toBe('privacy@waves.sa');
  });

  it('has no address when the variable is unset or blank', () => {
    expect(privacyContact({})).toBeNull();
    expect(privacyContact({ PRIVACY_EMAIL: '  ' })).toBeNull();
  });

  it('treats a reserved example domain as no address, so a fake one never reaches visitors', () => {
    expect(privacyContact({ PRIVACY_EMAIL: 'privacy@example.com' })).toBeNull();
    expect(privacyContact({ PRIVACY_EMAIL: 'x@mail.example.org' })).toBeNull();
  });

  it('shows the company mailbox instead of an address on the server’s own host name', () => {
    expect(privacyContact({ PRIVACY_EMAIL: 'privacy@srv123.hstgr.cloud' })).toBe('info@waves.sa');
  });
});
