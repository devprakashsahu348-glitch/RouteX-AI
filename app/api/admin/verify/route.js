import { ready } from '@/lib/db';
import { adminSession } from '@/lib/admin';
import { CITIES, MODES } from '@/lib/routes';
import { fail, ok, clean } from '@/lib/api';

export async function POST(req) {
  try {
    if (!(await adminSession())) return fail('Not allowed.', 403);
    const b = await req.json();
    const [a, c] = [clean(b.from, 40), clean(b.to, 40)].sort();
    const mode = clean(b.mode, 10);
    if (!CITIES[a] || !CITIES[c] || a === c || !MODES[mode]) return fail('Choose two different cities and a transport type.');
    const note = clean(b.note, 200);
    if (b.action !== 'unverify' && note.length < 10) return fail('Write how you checked this connection (at least 10 characters).');
    const sql = await ready();
    if (b.action === 'unverify') await sql`DELETE FROM verified_links WHERE from_city = ${a} AND to_city = ${c} AND mode = ${mode}`;
    else {
      await sql`DELETE FROM blocked_links WHERE from_city = ${a} AND to_city = ${c} AND mode = ${mode}`;
      await sql`INSERT INTO verified_links (from_city, to_city, mode, note) VALUES (${a}, ${c}, ${mode}, ${note})
      ON CONFLICT (from_city, to_city, mode) DO UPDATE SET note = EXCLUDED.note, verified_at = now()`;
    }
    return ok('Saved.');
  } catch (e) { console.error('admin verify', e); return fail('Could not save.', 500); }
}
