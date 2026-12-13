import Link from 'next/link';
import { meta } from '@/lib/site';
export const metadata = { ...meta('Page not found', 'This page does not exist. Plan a journey or return to the RouteX AI home page.', '/404', true), robots: { index: false, follow: true } };
export default function NotFound() {
  return (<div className="wrap sec center"><h1>This road does not lead anywhere</h1><p>The page you wanted is missing or has moved. Every destination has a way, so pick one below.</p>
    <p><Link className="btn" href="/plan">Plan a journey</Link> <Link className="btn line" href="/">Go home</Link></p></div>);
}
