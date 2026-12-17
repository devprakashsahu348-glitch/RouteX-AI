import { ready } from '@/lib/db';
import { adminSession } from '@/lib/admin';
import { CITIES, MODES } from '@/lib/routes';
import { fail, ok, clean } from '@/lib/api';

// Hide a connection that review confirmed is incorrect, or restore it.
export async function POST(req) {
  try {
    if (!(await adminSession())) return fail('Not allowed.', 403);
    const b = await req.json();
    const [a, c] = [clean(b.from, 40), clean(b.to, 40)].sort();
    const mode = clean(b.mode, 10), note = clean(b.note, 200), rid = Number(b.reportId);
    if (!CITIES[a] || !CITIES[c] || a === c || !MODES[mode]) return fail('Invalid connection.');
    const sql = await ready();
    if (b.action === 'unblock') {
      await sql`DELETE FROM blocked_links WHERE from_city = ${a} AND to_city = ${c} AND mode = ${mode}`;
      return ok('Restored.');
    }
    if (note.length < 10) return fail('Write why this connection is incorrect (at least 10 characters).');
    await sql`INSERT INTO blocked_links (from_city, to_city, mode, note) VALUES (${a}, ${c}, ${mode}, ${note})
      ON CONFLICT (from_city, to_city, mode) DO UPDATE SET note = EXCLUDED.note, blocked_at = now()`;
    await sql`DELETE FROM verified_links WHERE from_city = ${a} AND to_city = ${c} AND mode = ${mode}`;
    if (Number.isInteger(rid)) await sql`UPDATE route_reports SET status = 'resolved' WHERE id = ${rid}`;
    return ok('Connection hidden.');
  } catch (e) { console.error('admin block', e); return fail('Could not save.', 500); }
}
