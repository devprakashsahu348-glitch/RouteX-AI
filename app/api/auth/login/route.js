import { ready, tooMany, record } from '@/lib/db';
import { checkPassword, hashPassword, createSession, validEmail, clientIp } from '@/lib/auth';
import { fail, ok, clean } from '@/lib/api';

export async function POST(req) {
  try {
    const b = await req.json();
    const email = clean(b.email, 254).toLowerCase(), password = typeof b.password === 'string' ? b.password.slice(0, 72) : '';
    if (!validEmail(email) || !password) return fail('Enter your email and password.');
    const sql = await ready();
    const k1 = `login:${email}`, k2 = `loginip:${clientIp()}`;
    if ((await tooMany(sql, k1, 5, 15)) || (await tooMany(sql, k2, 20, 15))) return fail('Too many attempts. Please try again later.', 429);
    const rows = await sql`SELECT id, name, password_hash FROM users WHERE email = ${email}`;
    const good = rows.length ? await checkPassword(password, rows[0].password_hash) : (await hashPassword(password), false);
    if (!good) { await record(sql, k1); await record(sql, k2); return fail('Email or password is incorrect.', 401); }
    await createSession(rows[0], b.remember === 'on');
    return ok('Welcome back.');
  } catch (e) { console.error('login', e); return fail('We could not log you in right now. Please try again.', 500); }
}
