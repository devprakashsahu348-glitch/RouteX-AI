import Legal from '@/components/Legal';
import { meta } from '@/lib/site';
export const metadata = meta('Cookie policy', 'Which cookies and browser storage RouteX AI uses, what each is for and how to control them.', '/cookies');
export default function Cookies() {
  return (<Legal title="Cookie policy" path="/cookies">
    <h2>Essential</h2><ul><li>A login cookie that keeps you signed in. It is needed for accounts to work.</li>
      <li>Browser storage that remembers your theme, your cookie choice and campaign tags.</li></ul>
    <h2>Analytics (optional)</h2><p>If you choose Accept all, Google Analytics sets cookies that count visits and pages. Choose Essential only and it is never loaded.</p>
    <h2>Change your choice</h2><p>Clear this site’s data in your browser settings and the banner will ask again.</p>
  </Legal>);
}
