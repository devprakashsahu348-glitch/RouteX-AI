import Legal from '@/components/Legal';
import { SITE, meta } from '@/lib/site';
export const metadata = meta('Privacy policy', 'What personal data RouteX AI collects, why, how long it is kept and how you can ask for it to be deleted.', '/privacy');
export default function Privacy() {
  return (<Legal title="Privacy policy" path="/privacy">
    <p>{SITE.name} is run by {SITE.owner}. This policy explains what we collect and why.</p>
    <h2>Data we collect</h2>
    <ul><li>Account data: name, email address and a hashed password (we never store your password in readable form).</li>
      <li>Trips you choose to save, and messages you send through the contact form.</li>
      <li>Campaign tags such as utm_source, stored with sign-ups and messages to see which links bring visitors.</li>
      <li>Technical data like IP address, used briefly for rate limiting and security.</li>
      <li>Analytics data, only if you accept analytics cookies.</li></ul>
    <h2>How we use it</h2><p>To run your account, send password reset emails, answer messages, prevent abuse and improve the service. We do not sell your data.</p>
    <h2>Who handles it</h2><p>Hosting by Vercel, database by Supabase, email delivery by your mail provider (Gmail SMTP) and, if you accept analytics, Google Analytics. These providers process data on our behalf.</p>
    <h2>Retention and your rights</h2><p>We keep account data until you ask us to delete it. Email us to access, correct or delete your data, and we will respond within 30 days.</p>
    <h2>Children</h2><p>RouteX AI is not meant for children under 13.</p>
    <h2>Changes</h2><p>We will update the date above when this policy changes.</p>
  </Legal>);
}
