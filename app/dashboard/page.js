import Link from 'next/link';
import Icon from '@/components/Icon';
import Planner from '@/components/Planner';
import { ready } from '@/lib/db';
import { redirect } from 'next/navigation';
import { strictSession } from '@/lib/auth';
import { DeleteTrip } from '@/components/Small';
import { meta } from '@/lib/site';
export const metadata = meta('My trips', 'Your saved RouteX AI journeys.', '/dashboard', true);

const when = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default async function Dashboard() {
  const s = await strictSession();
  if (!s) redirect('/login?next=/dashboard');
  const sql = await ready();
  const trips = await sql`SELECT id, title, url, summary, created_at FROM trips WHERE user_id = ${s.uid} ORDER BY created_at DESC LIMIT 50`;
  const first = String(s.name || '').split(' ')[0];
  return (
    <section className="sec dash"><div className="wrap dashgrid">
      <aside className="side" aria-label="Dashboard menu"><Link href="/dashboard" aria-current="page">Dashboard</Link><Link href="/plan">Plan journey</Link><a href="#trips">Saved trips</a><Link href="/faq">Help and FAQ</Link><Link href="/contact">Contact support</Link></aside>
      <div>
      <div className="dash-head"><div><p className="muted sm" style={{ margin: 0 }}>Dashboard</p><h1 style={{ fontSize: '2.2rem' }}>Hello, {first}</h1><p className="lead" style={{ margin: 0 }}>Where are we going next?</p></div>
        <Link className="btn" href="/plan"><Icon name="route" /> New journey</Link></div>
      <div className="grid g3" style={{ margin: '24px 0' }}>
        <div className="stat-card"><Icon name="pin" /><div className="stat big">{trips.length}</div><span className="muted sm">Saved trips</span></div>
        <div className="stat-card"><Icon name="route" /><div className="stat" style={{ fontSize: '1.1rem' }}>{trips[0] ? trips[0].title : 'No trips yet'}</div><span className="muted sm">Latest plan</span></div>
        <div className="stat-card"><Icon name="wallet" /><div className="stat" style={{ fontSize: '1.1rem' }}>{trips[0] ? when(trips[0].created_at) : 'Plan your first trip'}</div><span className="muted sm">Last saved</span></div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'minmax(280px,380px) minmax(0,1fr)', alignItems: 'start' }} data-plan>
        <div><h2 style={{ fontSize: '1.2rem' }}>Quick plan</h2><Planner /></div>
        <div id="trips">
          <h2 style={{ fontSize: '1.2rem' }}>Saved trips</h2>
          {trips.length === 0 ? <div className="card"><p className="muted" style={{ margin: 0 }}>Nothing saved yet. Plan a journey and choose Save this trip.</p></div> :
            <div className="grid g2">{trips.map((t) => (
              <article className="tripcard" key={t.id}>
                <h3>{t.title}</h3><p className="muted sm">{t.summary}</p><p className="muted sm" style={{ margin: 0 }}>Saved {when(t.created_at)}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><Link className="btn line" href={t.url}>Open</Link><DeleteTrip id={t.id} /></div>
              </article>))}</div>}
        </div>
      </div>
    </div></div></section>
  );
}
