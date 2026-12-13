import Link from 'next/link';
import { ready } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { DeleteTrip } from '@/components/Small';
import { meta } from '@/lib/site';
export const metadata = meta('My trips', 'Your saved RouteX AI journeys.', '/dashboard', true);

export default async function Dashboard() {
  const s = await getSession();
  const sql = await ready();
  const trips = await sql`SELECT id, title, url, summary, created_at FROM trips WHERE user_id = ${s.uid} ORDER BY created_at DESC LIMIT 50`;
  return (
    <section className="sec"><div className="wrap prose">
      <h1>Hello, {s.name}</h1>
      <p className="lead">Your saved journeys are below.</p>
      <p><Link className="btn" href="/plan">Plan a new journey</Link></p>
      <h2>Saved trips</h2>
      {trips.length === 0 ? <p className="muted">No trips yet. Plan a journey and choose Save this trip.</p> : trips.map((t) => (
        <div className="trip" key={t.id}>
          <div><strong>{t.title}</strong><br /><span className="muted sm">{t.summary}</span></div>
          <div style={{ display: 'flex', gap: 8 }}><Link className="btn line" href={t.url}>Open</Link><DeleteTrip id={t.id} /></div>
        </div>
      ))}
    </div></section>
  );
}
