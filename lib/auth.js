import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';
import bcrypt from 'bcryptjs';
import { ready } from './db';

export const COOKIE = process.env.NODE_ENV === 'production' ? '__Host-rx_session' : 'rx_session';
const secretOk = () => (process.env.AUTH_SECRET || '').length >= 32;
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || '');

export async function createSession(user, remember = false) {
  if (!secretOk()) throw new Error('AUTH_SECRET must be at least 32 characters');
  const token = await new SignJWT({ uid: user.id, name: user.name })
    .setProtectedHeader({ alg: 'HS256' }).setIssuer('routex').setIssuedAt().setExpirationTime(remember ? '30d' : '1d').sign(key());
  cookies().set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/', ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
  });
}

export async function getSession() {
  const token = cookies().get(COOKIE)?.value;
  if (!token || !secretOk()) return null;
  try { return (await jwtVerify(token, key(), { issuer: 'routex', algorithms: ['HS256'] })).payload; } catch { return null; }
}

// Stricter check for anything that reads or changes account data: also rejects sessions
// issued before the last password change.
export async function strictSession() {
  const s = await getSession();
  if (!s) return null;
  try {
    const sql = await ready();
    const r = await sql`SELECT pw_changed_at FROM users WHERE id = ${s.uid}`;
    if (!r.length) return null;
    const t = r[0].pw_changed_at;
    if (t && (s.iat || 0) * 1000 < new Date(t).getTime() - 1000) return null;
    return s;
  } catch { return null; }
}

export const clearSession = () => cookies().set(COOKIE, '', { path: '/', maxAge: 0 });
export const hashPassword = (p) => bcrypt.hash(p, 12);
export const checkPassword = (p, h) => bcrypt.compare(p, h);

export const validEmail = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const validPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && Buffer.byteLength(p) <= 72 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p);
export const PASSWORD_RULE = 'Use 8-72 characters with an uppercase letter, a lowercase letter and a number.';

export function clientIp() {
  const h = headers();
  return (h.get('x-forwarded-for') || h.get('x-real-ip') || 'unknown').split(',')[0].trim();
}
