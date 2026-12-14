import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';
import bcrypt from 'bcryptjs';

export const COOKIE = 'rx_session';
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || '');

export async function createSession(user, remember = false) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is not set');
  const token = await new SignJWT({ uid: user.id, name: user.name })
    .setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(remember ? '30d' : '1d').sign(key());
  cookies().set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/', ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
  });
}

export async function getSession() {
  const token = cookies().get(COOKIE)?.value;
  if (!token || !process.env.AUTH_SECRET) return null;
  try { return (await jwtVerify(token, key())).payload; } catch { return null; }
}

export const clearSession = () => cookies().set(COOKIE, '', { path: '/', maxAge: 0 });
export const hashPassword = (p) => bcrypt.hash(p, 12);
export const checkPassword = (p, h) => bcrypt.compare(p, h);

export const validEmail = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const validPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && p.length <= 72 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p);
export const PASSWORD_RULE = 'Use 8-72 characters with an uppercase letter, a lowercase letter and a number.';

export function clientIp() {
  const h = headers();
  return (h.get('x-forwarded-for') || h.get('x-real-ip') || 'unknown').split(',')[0].trim();
}
