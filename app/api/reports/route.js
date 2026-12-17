import { ready, tooMany, record } from '@/lib/db';
import { strictSession } from '@/lib/auth';
import { CITIES, MODES } from '@/lib/routes';
import { fail, ok, clean } from '@/lib/api';

const KINDS = ['connection', 'station', 'info', 'other'];

export async function POST(req) {
  try {
    const s = await strictSession();
    if (!s) return fail('Log in to send a report.', 401);
    const b = await req.json();
    const from = clean(b.from, 40), to = clean(b.to, 40), mode = clean(b.mode, 10), kind = clean(b.kind, 20);
    if (!CITIES[from] || !CITIES[to] || !MODES[mode] || !KINDS.includes(kind)) return fail('Choose the part of the route and the problem.');
    const description = clean(b.description, 600), p = clean(b.page, 400), page = /^\/plan\?[\w\-%.,+=&~]*$/.test(p) ? p : '';
    const sql = await ready();
    const key = `report:${s.uid}`;
    if (await tooMany(sql, key, 10, 60)) return fail('Too many reports. Please try again later.', 429);
    await record(sql, key);
    await sql`INSERT INTO route_reports (user_id, from_city, to_city, mode, kind, description, page) VALUES (${s.uid}, ${from}, ${to}, ${mode}, ${kind}, ${description}, ${page})`;
    return ok('Thank you. Your report was sent for review.');
  } catch (e) { console.error('report', e); return fail('The report could not be sent. Please try again.', 500); }
}
