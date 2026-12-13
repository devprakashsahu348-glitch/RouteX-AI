import Faq from '@/components/Faq';
import Crumbs from '@/components/Crumbs';
import { meta } from '@/lib/site';
export const metadata = meta('FAQ', 'Answers about how RouteX AI finds routes, how accurate fares are, return trips, accounts and booking.', '/faq');
export default function FaqPage() {
  return (<><Crumbs items={[{ name: 'FAQ', path: '/faq' }]} /><section className="sec" style={{ paddingTop: 24 }}><div className="wrap prose"><h1>Frequently asked questions</h1><Faq /></div></section></>);
}
