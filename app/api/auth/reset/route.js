import crypto from 'node:crypto';
import { ready } from '@/lib/db';
import { hashPassword, validPassword, PASSWORD_RULE } from '@/lib/auth';
import { fail, ok, clean } from '@/lib/api';

export async function POST(req) {
  try {
    const b = await req.json();
    const token = clean(b.token, 100);
    if (!/^[a-f0-9]{64}$/.test(token)) return fail('This reset link is not valid. Request a new one.');
    if (!validPassword(b.password)) return fail(PASSWORD_RULE);
    if (b.password !== b.confirm) return fail('The two passwords do not match.');
    const sql = await ready();
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const used = await sql`UPDATE reset_tokens SET used_at = now() WHERE token_hash = ${hash} AND used_at IS NULL AND expires_at > now() RETURNING user_id`;
    if (!used.length) return fail('This reset link has expired or was already used. Request a new one.', 410);
    await sql`UPDATE users SET password_hash = ${await hashPassword(b.password)}, pw_changed_at = now() WHERE id = ${used[0].user_id}`;
    return ok('Password updated. Taking you to log in.');
  } catch (e) { console.error('reset', e); return fail('We could not update your password. Please try again.', 500); }
}
