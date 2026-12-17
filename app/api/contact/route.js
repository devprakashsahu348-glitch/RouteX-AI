import { ready, tooMany, record } from '@/lib/db';
import { validEmail, clientIp } from '@/lib/auth';
import { sendMail } from '@/lib/mail';
import { SITE } from '@/lib/site';
import { fail, ok, clean, cleanUtm } from '@/lib/api';

export async function POST(req) {
  try {
    const b = await req.json();
    const name = clean(b.name, 80), email = clean(b.email, 254).toLowerCase(), subject = clean(b.subject, 120).replace(/[\r\n]+/g, ' '), message = clean(b.message, 3000);
    if (name.length < 2 || !subject || message.length < 10) return fail('Fill in your name, a subject and a message of at least 10 characters.');
    if (!validEmail(email)) return fail('Enter a valid email address.');
    const sql = await ready();
    const k = `contact:${clientIp()}`;
    if (await tooMany(sql, k, 5, 60)) return fail('Too many messages. Please try again later.', 429);
    await record(sql, k);
    await sql`INSERT INTO messages (name, email, subject, message, utm) VALUES (${name}, ${email}, ${subject}, ${message}, ${JSON.stringify(cleanUtm(b.utm))}::jsonb)`;
    try { await sendMail({ to: SITE.email, replyTo: email, subject: `[RouteX AI] ${subject}`, text: `From: ${name} <${email}>\n\n${message}` }); } catch (e) { console.error('mail', e); }
    return ok('Thanks. Your message was sent and we will reply by email.');
  } catch (e) { console.error('contact', e); return fail('Your message could not be sent. Please email us directly.', 500); }
}
