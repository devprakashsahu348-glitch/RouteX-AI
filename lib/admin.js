import { ready } from './db';
import { getSession } from './auth';
import { SITE } from './site';

// Admins are the emails in ADMIN_EMAILS (comma separated). Defaults to the site owner.
export async function adminSession() {
  const s = await getSession();
  if (!s) return null;
  const list = (process.env.ADMIN_EMAILS || SITE.email).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const sql = await ready();
  const r = await sql`SELECT email FROM users WHERE id = ${s.uid}`;
  return r.length && list.includes(r[0].email) ? s : null;
}
