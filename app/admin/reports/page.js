import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ready } from '@/lib/db';
import { adminSession } from '@/lib/admin';
import { MODES, CITIES } from '@/lib/routes';
import { ReportActions, VerifyForm, Unverify, Unblock } from '@/components/AdminTools';
import { meta } from '@/lib/site';
export const metadata = meta('Route reports', 'Review route reports.', '/admin/reports', true);

const KIND = { connection: 'Connection does not exist', station: 'Station or stop problem', info: 'Fare, time or distance wrong', other: 'Other' };
const STATUSES = ['open', 'investigating', 'resolved', 'rejected'];
const LABEL = { open: 'Pending', investigating: 'Investigating', resolved: 'Resolved', rejected: 'Rejected' };
const PER = 25;
const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default async function AdminReports({ searchParams }) {
  if (!(await adminSession())) notFound();
  const sp = searchParams;
  const status = STATUSES.includes(sp.status) ? sp.status : '';
  const mode = MODES[sp.mode] ? sp.mode : '';
  const q = String(sp.q || '').trim().slice(0, 60);
  const like = '%' + q.replace(/[\\%_]/g, '\\$&') + '%';
  const page = Math.max(1, parseInt(sp.page) || 1), off = (page - 1) * PER;
  const href = (o) => { const p = new URLSearchParams(Object.entries({ status, mode, q, ...o }).filter(([, v]) => v)); const s = p.toString(); return '/admin/reports' + (s ? '?' + s : ''); };

  const sql = await ready();
  const [c] = await sql`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE status = 'open')::int AS open,
      count(*) FILTER (WHERE status IN ('investigating', 'reviewed'))::int AS investigating,
      count(*) FILTER (WHERE status = 'resolved')::int AS resolved,
      count(*) FILTER (WHERE status = 'rejected')::int AS rejected FROM route_reports`;
  const [vc] = await sql`SELECT count(*)::int AS n FROM verified_links`;
  const [bc] = await sql`SELECT count(*)::int AS n FROM blocked_links`;
  const blockedList = await sql`SELECT from_city, to_city, mode, note, blocked_at FROM blocked_links ORDER BY blocked_at DESC LIMIT 100`;
  const rows = await sql`SELECT r.id, r.from_city, r.to_city, r.mode, r.kind, r.description, r.page, r.status, r.created_at, u.email
    FROM route_reports r LEFT JOIN users u ON u.id = r.user_id
    WHERE (${status}::text = '' OR r.status = ${status} OR (${status}::text = 'investigating' AND r.status = 'reviewed'))
      AND (${mode}::text = '' OR r.mode = ${mode})
      AND (${q}::text = '' OR r.from_city ILIKE ${like} OR r.to_city ILIKE ${like} OR r.description ILIKE ${like} OR u.email ILIKE ${like})
    ORDER BY (r.status = 'open') DESC, r.created_at DESC LIMIT ${PER + 1} OFFSET ${off}`;
  const more = rows.length > PER, reports = rows.slice(0, PER);
  const verified = await sql`SELECT from_city, to_city, mode, note, verified_at FROM verified_links
    WHERE (${mode}::text = '' OR mode = ${mode}) AND (${q}::text = '' OR from_city ILIKE ${like} OR to_city ILIKE ${like} OR note ILIKE ${like})
    ORDER BY verified_at DESC LIMIT 100`;

  const cards = [['Total reports', c.total, href({ status: '', page: '' }), ''], ['Pending', c.open, href({ status: 'open', page: '' }), 'open'], ['Investigating', c.investigating, href({ status: 'investigating', page: '' }), 'investigating'], ['Resolved', c.resolved, href({ status: 'resolved', page: '' }), 'resolved'], ['Rejected', c.rejected, href({ status: 'rejected', page: '' }), 'rejected'], ['Verified connections', vc.n, '#verified', 'v'], ['Hidden connections', bc.n, '#hidden', 'h']];

  return (
    <section className="sec"><div className="wrap">
      <h1 style={{ fontSize: '2rem' }}>Route reports</h1>
      <p className="muted">Pending and investigating reports turn that connection red for everyone. Resolving or rejecting a report clears it. A connection turns green only when you mark it verified with written evidence.</p>

      <div className="grid g3 adm-stats" style={{ margin: '20px 0' }}>
        {cards.map(([t, n, h, k]) => (
          <Link href={h} className={`stat-card${status === k && k ? ' on' : ''}`} key={t}><span className="muted sm">{t}</span><span className="stat big">{n}</span></Link>))}
      </div>

      <form method="get" action="/admin/reports" className="card adm-filter">
        <input name="q" defaultValue={q} placeholder="Search a city, route, user or text" aria-label="Search reports" maxLength={60} />
        <select name="status" defaultValue={status} aria-label="Status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}</select>
        <select name="mode" defaultValue={mode} aria-label="Transport"><option value="">All transport</option>{Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn" type="submit">Filter</button>
        <Link className="btn line" href="/admin/reports">Reset</Link>
      </form>

      <h2 style={{ fontSize: '1.2rem', marginTop: 28 }}>Reports{status ? `: ${LABEL[status]}` : ''}{mode ? ` · ${MODES[mode]}` : ''}{q ? ` · “${q}”` : ''}</h2>
      {reports.length === 0 ? <p className="muted">No reports match these filters.</p> : reports.map((r) => (
        <article className="route" key={r.id}>
          <header><div><span className="tag">{r.from_city} to {r.to_city} · {MODES[r.mode]}</span> <span className={`chip ${r.status === 'resolved' ? 'good' : r.status === 'rejected' ? 'est' : ''}`}>{LABEL[r.status === 'reviewed' ? 'investigating' : r.status] || r.status}</span></div><span className="muted sm">{when(r.created_at)}</span></header>
          <p style={{ margin: '0 0 6px' }}><strong>{KIND[r.kind]}</strong></p>
          {r.description ? <p className="adm-desc">{r.description}</p> : <p className="muted sm">No description given.</p>}
          <p className="muted sm">Reported by {r.email || 'a deleted account'}{r.page && r.page.startsWith('/plan?') ? <> · <a href={r.page}>open the plan page</a></> : ''}</p>
          <ReportActions id={r.id} status={r.status} from={r.from_city} to={r.to_city} mode={r.mode} />
        </article>))}
      <div style={{ display: 'flex', gap: 10, margin: '12px 0 28px' }}>
        {page > 1 && <Link className="btn line" href={href({ page: page - 1 })}>Previous</Link>}
        {more && <Link className="btn line" href={href({ page: page + 1 })}>Next</Link>}
      </div>

      <div className="card" id="hidden" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem' }}>Hidden connections</h2>
        <p className="muted sm">These were confirmed incorrect and never appear in results. Restore one if it turns out to be right.</p>
        {blockedList.length === 0 ? <p className="muted">None hidden.</p> : <div className="tablewrap"><table><thead><tr><th>Connection</th><th>Hidden</th><th>Reason</th><th /></tr></thead><tbody>
          {blockedList.map((v) => <tr key={v.from_city + v.to_city + v.mode}><td>{v.from_city} to {v.to_city} ({MODES[v.mode]})</td><td>{when(v.blocked_at)}</td><td>{v.note}</td><td><Unblock from={v.from_city} to={v.to_city} mode={v.mode} /></td></tr>)}
        </tbody></table></div>}
      </div>

      <div className="card" id="verified">
        <h2 style={{ fontSize: '1.2rem' }}>Verified connections</h2>
        <p className="muted sm">Add a connection only after checking it with the official operator, and write how you checked.</p>
        <VerifyForm cities={Object.keys(CITIES)} modes={Object.entries(MODES)} />
        {verified.length === 0 ? <p className="muted" style={{ marginTop: 14 }}>Nothing verified yet.</p> : <div className="tablewrap" style={{ marginTop: 16 }}><table><thead><tr><th>Connection</th><th>Checked</th><th>Evidence</th><th /></tr></thead><tbody>
          {verified.map((v) => <tr key={v.from_city + v.to_city + v.mode}><td>{v.from_city} to {v.to_city} ({MODES[v.mode]})</td><td>{when(v.verified_at)}</td><td>{v.note}</td><td><Unverify from={v.from_city} to={v.to_city} mode={v.mode} /></td></tr>)}
        </tbody></table></div>}
      </div>
    </div></section>
  );
}
