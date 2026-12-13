import Legal from '@/components/Legal';
import { meta } from '@/lib/site';
export const metadata = meta('Cookie policy', 'Which cookies and browser storage RouteX AI uses, what each is for and how to control them.', '/cookies');
export default function Cookies() {
  return (<Legal title="Cookie policy" path="/cookies">
    <h2>Essential</h2><ul><li><strong>rx_session</strong>: keeps you logged in for up to 7 days. It is HttpOnly and needed for accounts to work.</li>
      <li><strong>Browser storage</strong>: remembers your theme (rx_theme), your cookie choice (rx_consent) and campaign tags (rx_utm).</li></ul>
    <h2>Analytics (optional)</h2><p>If you choose Accept all, Google Analytics sets cookies that count visits and pages. Choose Essential only and it is never loaded.</p>
    <h2>Change your choice</h2><p>Clear this site’s data in your browser settings and the banner will ask again.</p>
  </Legal>);
}
