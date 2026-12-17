import { ready } from './db';
import { strictSession } from './auth';

// Admins are the emails listed in ADMIN_EMAILS (comma separated). With no list set, nobody is an admin.
export async function adminSession() {
  const list = (process.env.ADMIN_EMAILS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (!list.length) return null;
  const s = await strictSession();
  if (!s) return null;
  const sql = await ready();
  const r = await sql`SELECT email FROM users WHERE id = ${s.uid}`;
  return r.length && list.includes(r[0].email) ? s : null;
}
