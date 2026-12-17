import { ready, tooMany, record } from '@/lib/db';
import { strictSession } from '@/lib/auth';
import { fail, ok, clean } from '@/lib/api';

export async function POST(req) {
  try {
    const s = await strictSession();
    if (!s) return fail('Log in to save trips.', 401);
    const b = await req.json();
    const url = clean(b.url, 600);
    if (!/^\/plan\?[\w\-%.,+=&~]*$/.test(url)) return fail('Invalid trip.');
    const sql = await ready();
    const key = `trip:${s.uid}`;
    if (await tooMany(sql, key, 30, 60)) return fail('Too many saves. Please try again later.', 429);
    const n = await sql`SELECT count(*)::int AS n FROM trips WHERE user_id = ${s.uid}`;
    if (n[0].n >= 100) return fail('You have reached the limit of 100 saved trips. Delete some first.');
    await record(sql, key);
    await sql`INSERT INTO trips (user_id, title, url, summary) VALUES (${s.uid}, ${clean(b.title, 140)}, ${url}, ${clean(b.summary, 1500)})`;
    return ok('Saved.');
  } catch (e) { console.error('trips', e); return fail('Could not save the trip.', 500); }
}

export async function DELETE(req) {
  try {
    const s = await strictSession();
    if (!s) return fail('Log in first.', 401);
    const id = Number(new URL(req.url).searchParams.get('id'));
    if (!Number.isInteger(id)) return fail('Invalid trip.');
    const sql = await ready();
    await sql`DELETE FROM trips WHERE id = ${id} AND user_id = ${s.uid}`;
    return ok('Deleted.');
  } catch (e) { console.error('trips', e); return fail('Could not delete.', 500); }
}
