import { ready } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { fail, ok, clean } from '@/lib/api';

export async function POST(req) {
  const s = await getSession();
  if (!s) return fail('Log in to save trips.', 401);
  const b = await req.json();
  const url = clean(b.url, 600);
  if (!url.startsWith('/plan?')) return fail('Invalid trip.');
  const sql = await ready();
  await sql`INSERT INTO trips (user_id, title, url, summary) VALUES (${s.uid}, ${clean(b.title, 140)}, ${url}, ${clean(b.summary, 1500)})`;
  return ok('Saved.');
}

export async function DELETE(req) {
  const s = await getSession();
  if (!s) return fail('Log in first.', 401);
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id)) return fail('Invalid trip.');
  const sql = await ready();
  await sql`DELETE FROM trips WHERE id = ${id} AND user_id = ${s.uid}`;
  return ok('Deleted.');
}
