import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { CookieOptions } from 'express';

export const SESSION_COOKIE_NAME = 'clinic_session';

export function generateSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashSessionToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export function signSessionToken(rawToken: string, secret: string): string {
  const signature = createHmac('sha256', secret)
    .update(rawToken)
    .digest('base64url');
  return `${rawToken}.${signature}`;
}

export function verifySignedSessionToken(
  signedValue: string,
  secret: string,
): string | null {
  const separatorIndex = signedValue.lastIndexOf('.');
  if (separatorIndex <= 0 || separatorIndex === signedValue.length - 1) {
    return null;
  }

  const rawToken = signedValue.slice(0, separatorIndex);
  const providedSignature = signedValue.slice(separatorIndex + 1);
  const expectedSignature = createHmac('sha256', secret)
    .update(rawToken)
    .digest('base64url');

  const providedBuffer = Buffer.from(providedSignature, 'utf8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  return rawToken;
}

export function parseCookieHeader(
  header: string | undefined,
): Record<string, string> {
  if (!header) {
    return {};
  }

  const cookies: Record<string, string> = {};

  for (const part of header.split(';')) {
    const equalsIndex = part.indexOf('=');
    if (equalsIndex === -1) {
      continue;
    }

    const name = part.slice(0, equalsIndex).trim();
    const rawValue = part.slice(equalsIndex + 1).trim();

    if (!name) {
      continue;
    }

    try {
      cookies[name] = decodeURIComponent(rawValue);
    } catch {
      cookies[name] = rawValue;
    }
  }

  return cookies;
}

export function getSessionCookieOptions(
  maxAgeMs: number,
  secure: boolean,
): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function getClearSessionCookieOptions(secure: boolean): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
  };
}
