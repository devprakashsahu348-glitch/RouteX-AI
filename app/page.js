import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Planner from '@/components/Planner';
import Faq from '@/components/Faq';
import Legend from '@/components/Legend';
import { meta } from '@/lib/site';
import { getSession } from '@/lib/auth';

export const metadata = { ...meta('RouteX AI: Smart Travel Planner for India', 'Find the cheapest, fastest and most practical way to any destination. RouteX AI joins trains, buses, flights and ferries into one journey, with a separate return route.', '/'), title: { absolute: 'RouteX AI: Smart Travel Planner for India' } };

const features = [
  ['route', 'Routes that connect', 'No direct train? RouteX AI searches up to four connected legs across trains, buses, flights and ferries.'],
  ['wallet', 'Budget in view', 'See the fare for every leg and the total for all travellers against the budget you set.'],
  ['flight', 'Return by a different way', 'The trip home is searched on its own, so it can be cheaper than going back the way you came.'],
  ['shield', 'Honest about availability', 'Each result is labelled ESTIMATED, LIVE (flight prices only) or Verified, and availability is never confirmed. Check with the official operator before you book.'],
];

export default async function Home() {
  const session = await getSession();
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>Every destination has a way.</h1>
            <p className="lead">Tell RouteX AI where you are going. It finds the cheapest, fastest and most practical way, even when no single train, bus or flight goes all the way.</p>
            <div className="modes" aria-label="Transport modes covered"><Icon name="train" /><Icon name="bus" /><Icon name="flight" /><Icon name="ship" /></div>
            <Image src="/logo-full.webp" alt="RouteX AI logo: a road leaving a map pin past a train, bus, plane and ship" width={420} height={224} priority style={{ maxWidth: '100%', height: 'auto' }} />
          </div>
          <Planner locked={!session} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2>Built for journeys that are hard to book</h2>
          <div className="grid g4" style={{ marginTop: 24 }}>
            {features.map(([i, t, d]) => <div className="feat" key={t}><Icon name={i} /><h3>{t}</h3><p className="muted" style={{ margin: 0 }}>{d}</p></div>)}
          </div>
        </div>
      </section>
      <section className="sec"><div className="wrap"><Legend /></div></section>
      <section className="sec alt">
        <div className="wrap grid g2" style={{ alignItems: 'center' }}>
          <div>
            <h2>How a plan comes together</h2>
            <ol className="prose" style={{ paddingLeft: 20 }}>
              <li>Enter your start, destination and any extra cities.</li>
              <li>RouteX AI links every city by train, bus, flight and ferry, then searches the combinations.</li>
              <li>You compare cheapest, fastest and smart alternative routes, then a return route.</li>
              <li>Confirm seats and fares with the official operator for each leg, then book there.</li>
            </ol>
            <Link className="btn" href="/plan">Start planning</Link>
          </div>
          <div className="card"><h3>Example: Bhubaneswar to Rameswaram</h3><p className="muted">With no confirmed seats on the direct train, RouteX AI can offer a connection through Chennai or Visakhapatnam, or a flight to Madurai and a train from there.</p><Link href="/plan?from=Bhubaneswar&to=Rameswaram&n=2&budget=10000&pref=cheapest">See this plan</Link></div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap prose"><h2>Frequently asked questions</h2><Faq /></div>
      </section>
    </>
  );
}
