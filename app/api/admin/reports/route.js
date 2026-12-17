import { ready } from '@/lib/db';
import { adminSession } from '@/lib/admin';
import { fail, ok } from '@/lib/api';

export async function PATCH(req) {
  try {
    if (!(await adminSession())) return fail('Not allowed.', 403);
    const b = await req.json();
    const id = Number(b.id);
    if (!Number.isInteger(id) || !['open', 'investigating', 'resolved', 'rejected'].includes(b.status)) return fail('Invalid request.');
    const sql = await ready();
    await sql`UPDATE route_reports SET status = ${b.status} WHERE id = ${id}`;
    return ok('Updated.');
  } catch (e) { console.error('admin reports', e); return fail('Could not update.', 500); }
}
