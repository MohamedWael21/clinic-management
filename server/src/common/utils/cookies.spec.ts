import {
  generateSessionToken,
  hashSessionToken,
  parseCookieHeader,
  signSessionToken,
  verifySignedSessionToken,
} from './cookies.js';

describe('cookies utilities', () => {
  const secret = 'test-session-secret-that-is-at-least-32-chars';

  it('signs and verifies a session token round-trip', () => {
    const raw = generateSessionToken();
    const signed = signSessionToken(raw, secret);

    expect(signed).not.toBe(raw);
    expect(verifySignedSessionToken(signed, secret)).toBe(raw);
  });

  it('rejects tampered tokens or wrong secrets', () => {
    const raw = generateSessionToken();
    const signed = signSessionToken(raw, secret);

    expect(verifySignedSessionToken(`${signed}x`, secret)).toBeNull();
    expect(verifySignedSessionToken(raw, secret)).toBeNull();
    expect(
      verifySignedSessionToken(
        signed,
        'different-secret-that-is-also-at-least-32-chars',
      ),
    ).toBeNull();
  });

  it('hashes raw tokens deterministically with SHA-256 hex', () => {
    const hashA = hashSessionToken('abc');
    const hashB = hashSessionToken('abc');
    const hashC = hashSessionToken('abd');

    expect(hashA).toHaveLength(64);
    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(hashC);
  });

  it('parses Cookie headers safely including encoded values', () => {
    const parsed = parseCookieHeader('foo=bar; clinic_session=tok%2E123; empty=');

    expect(parsed).toEqual({
      foo: 'bar',
      clinic_session: 'tok.123',
      empty: '',
    });
    expect(parseCookieHeader(undefined)).toEqual({});
  });
});
