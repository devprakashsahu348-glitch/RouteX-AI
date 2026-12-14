import Legal from '@/components/Legal';
import { SITE, meta } from '@/lib/site';
export const metadata = meta('Terms and conditions', 'The rules for using RouteX AI, including that fares and availability are estimates and tickets are booked with third parties.', '/terms');
export default function Terms() {
  return (<Legal title="Terms and conditions" path="/terms">
    <p>By using {SITE.name} you agree to these terms.</p>
    <h2>What the service is</h2><p>RouteX AI is a planning tool. It suggests journeys and estimates cost and time. It does not sell tickets and does not guarantee seats, fares, schedules or connections.</p>
    <h2>Estimates only</h2><p>Always confirm every leg on the official provider site before you pay or travel. We are not liable for missed connections, price changes or cancelled services.</p>
    <h2>Your account</h2><p>Keep your password private and give accurate details. We may suspend accounts that abuse the service, attempt to break it or scrape it at scale.</p>
    <h2>Third-party services</h2><p>Tickets and seats are provided by independent operators and booking services that we do not control. Their terms apply when you book with them.</p>
    <h2>Intellectual property</h2><p>The RouteX AI name, logo and code are © {SITE.owner}. All rights reserved.</p>
    <h2>Liability</h2><p>The service is provided as is. To the extent allowed by law, {SITE.owner} is not liable for losses from using it.</p>
    <h2>Governing law</h2><p>These terms follow the laws of India.</p>
  </Legal>);
}
