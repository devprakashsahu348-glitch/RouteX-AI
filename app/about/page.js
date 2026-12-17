import Link from 'next/link';
import Crumbs from '@/components/Crumbs';
import { SITE, meta } from '@/lib/site';
export const metadata = meta('About', 'RouteX AI helps travellers reach hard-to-book destinations by connecting trains, buses, flights and ferries. Learn how it works and who builds it.', '/about');
export default function About() {
  return (<><Crumbs items={[{ name: 'About', path: '/about' }]} /><section className="sec" style={{ paddingTop: 24 }}><div className="wrap prose">
    <h1>About RouteX AI</h1>
    <p className="lead">{SITE.tagline} Our mission is to find the smartest, cheapest and fastest way to reach any destination.</p>
    <h2>The problem</h2><p>Reaching a place like Rameswaram can mean checking trains, nearby stations, buses and flights on separate sites, then adding the costs by hand. When the direct train is full, most tools stop.</p>
    <h2>What RouteX AI does</h2><p>It treats cities as points and every train, bus, flight and ferry as a link, then searches connected legs and ranks the results. Return trips are searched separately, and extra stops are added to one budget.</p>
    <h2>How accurate is it?</h2><p>Fares and durations are estimates based on distance, and RouteX AI does not hold live seat data. A connection is marked <strong>Verified</strong> only when an administrator has checked it with the official operator and recorded the evidence. Connections people report as wrong are flagged, and ones confirmed incorrect are removed. Verification does not guarantee seats or fares, so always confirm tickets with the official operator.</p>
    <h2>Author</h2><p><strong>{SITE.owner}</strong> created RouteX AI as a computer science project. Write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
    <p><Link className="btn" href="/plan">Plan a journey</Link></p>
  </div></section></>);
}
