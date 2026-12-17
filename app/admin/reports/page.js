import { notFound } from 'next/navigation';
import { ready } from '@/lib/db';
import { adminSession } from '@/lib/admin';
import { CITIES, MODES } from '@/lib/routes';
import { ReportActions, VerifyForm, Unverify } from '@/components/AdminTools';
import { meta } from '@/lib/site';
export const metadata = meta('Route reports', 'Review route reports.', '/admin/reports', true);

const KIND = { connection: 'Connection does not exist', station: 'Station or stop problem', info: 'Fare, time or distance wrong', other: 'Other' };
const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default async function AdminReports() {
  if (!(await adminSession())) notFound();
  const sql = await ready();
  const reports = await sql`SELECT r.id, r.from_city, r.to_city, r.mode, r.kind, r.description, r.page, r.status, r.created_at, u.email
    FROM route_reports r LEFT JOIN users u ON u.id = r.user_id ORDER BY (r.status = 'open') DESC, r.created_at DESC LIMIT 200`;
  const verified = await sql`SELECT from_city, to_city, mode, note, verified_at FROM verified_links ORDER BY verified_at DESC`;
  return (
    <section className="sec"><div className="wrap">
      <h1 style={{ fontSize: '2rem' }}>Route reports</h1>
      <p className="muted">Open reports turn that connection red for everyone until it is resolved. A connection turns green only when you mark it verified after checking it with the official operator.</p>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem' }}>Mark a connection as verified</h2>
        <VerifyForm cities={Object.keys(CITIES)} modes={Object.entries(MODES)} />
        {verified.length > 0 && <div className="tablewrap" style={{ marginTop: 16 }}><table><thead><tr><th>Connection</th><th>Checked</th><th>Note</th><th /></tr></thead><tbody>
          {verified.map((v) => <tr key={v.from_city + v.to_city + v.mode}><td>{v.from_city} to {v.to_city} ({MODES[v.mode]})</td><td>{when(v.verified_at)}</td><td>{v.note}</td><td><Unverify from={v.from_city} to={v.to_city} mode={v.mode} /></td></tr>)}
        </tbody></table></div>}
      </div>
      <h2 style={{ fontSize: '1.2rem' }}>Reports ({reports.filter((r) => r.status === 'open').length} open)</h2>
      {reports.length === 0 ? <p className="muted">No reports yet.</p> : reports.map((r) => (
        <article className="route" key={r.id}>
          <header><div><span className="tag">{r.from_city} to {r.to_city} · {MODES[r.mode]}</span> <span className={`chip ${r.status === 'open' ? '' : 'good'}`}>{r.status}</span></div><span className="muted sm">{when(r.created_at)}</span></header>
          <p style={{ margin: '0 0 6px' }}><strong>{KIND[r.kind]}</strong>{r.description ? `: ${r.description}` : ''}</p>
          <p className="muted sm">From {r.email || 'a deleted account'}{r.page && r.page.startsWith('/plan?') ? <> · <a href={r.page}>plan page</a></> : ''}</p>
          <ReportActions id={r.id} status={r.status} />
        </article>))}
    </div></section>
  );
}
