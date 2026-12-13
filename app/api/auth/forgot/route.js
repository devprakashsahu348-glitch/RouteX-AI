import crypto from 'node:crypto';
import { ready, tooMany, record } from '@/lib/db';
import { validEmail, clientIp } from '@/lib/auth';
import { sendMail } from '@/lib/mail';
import { SITE } from '@/lib/site';
import { fail, ok, clean } from '@/lib/api';

const SAME = 'If that email has an account, a reset link is on its way. It works for 30 minutes and only once.';

export async function POST(req) {
  try {
    const b = await req.json();
    const email = clean(b.email, 254).toLowerCase();
    if (!validEmail(email)) return fail('Enter a valid email address.');
    const sql = await ready();
    const k1 = `forgot:${email}`, k2 = `forgotip:${clientIp()}`;
    if ((await tooMany(sql, k1, 3, 60)) || (await tooMany(sql, k2, 10, 60))) return fail('Too many requests. Try again in an hour.', 429);
    await record(sql, k1); await record(sql, k2);
    const rows = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (rows.length) {
      const token = crypto.randomBytes(32).toString('hex');
      const hash = crypto.createHash('sha256').update(token).digest('hex');
      await sql`DELETE FROM reset_tokens WHERE user_id = ${rows[0].id}`;
      await sql`INSERT INTO reset_tokens (user_id, token_hash, expires_at) VALUES (${rows[0].id}, ${hash}, now() + interval '30 minutes')`;
      const link = `${SITE.url}/reset-password?token=${token}`;
      await sendMail({ to: email, subject: 'Reset your RouteX AI password', text: `Hello,\n\nUse this link to choose a new password. It works for 30 minutes and only once:\n\n${link}\n\nIf you did not ask for this, ignore this email.\n\nRouteX AI` });
    }
    return ok(SAME);
  } catch (e) { console.error('forgot', e); return fail('We could not send the email right now. Please try again.', 500); }
}
