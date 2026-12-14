import { ready, tooMany, record } from '@/lib/db';
import { hashPassword, validEmail, validPassword, PASSWORD_RULE, clientIp } from '@/lib/auth';
import { fail, ok, clean, cleanUtm } from '@/lib/api';

export async function POST(req) {
  try {
    const b = await req.json();
    const name = clean(b.name, 80), email = clean(b.email, 254).toLowerCase();
    if (name.length < 2) return fail('Enter your full name.');
    if (!validEmail(email)) return fail('Enter a valid email address.');
    if (!validPassword(b.password)) return fail(PASSWORD_RULE);
    const cc = clean(b.cc, 5), digits = clean(b.phone, 20).replace(/[\s-]/g, '');
    if (!/^\+\d{1,3}$/.test(cc) || !/^\d{6,12}$/.test(digits)) return fail('Enter a valid mobile number.');
    if (b.terms !== 'on') return fail('Please accept the terms and conditions.');
    if (b.password !== b.confirm) return fail('The two passwords do not match.');
    const sql = await ready();
    const ipKey = `signup:${clientIp()}`;
    if (await tooMany(sql, ipKey, 8, 60)) return fail('Too many attempts. Please try again later.', 429);
    await record(sql, ipKey);
    const hash = await hashPassword(b.password);
    const rows = await sql`INSERT INTO users (name, email, phone, password_hash, utm) VALUES (${name}, ${email}, ${cc + digits}, ${hash}, ${JSON.stringify(cleanUtm(b.utm))}::jsonb)
      ON CONFLICT (email) DO NOTHING RETURNING id`;
    if (!rows.length) return fail('An account with this email already exists. Log in instead.', 409);
    return ok('Account created. Taking you to log in.');
  } catch (e) { console.error('signup', e); return fail('We could not create your account right now. Please try again.', 500); }
}
