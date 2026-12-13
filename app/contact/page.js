import Form from '@/components/Form';
import Crumbs from '@/components/Crumbs';
import { SITE, meta } from '@/lib/site';
export const metadata = meta('Contact', 'Write to the RouteX AI team about a route, a bug or a partnership. We reply by email.', '/contact');

export default function Contact() {
  return (
    <>
      <Crumbs items={[{ name: 'Contact', path: '/contact' }]} />
      <section className="sec" style={{ paddingTop: 24 }}><div className="wrap grid g2">
        <div><h1>Contact us</h1><p className="lead">Questions, route problems or ideas are welcome.</p>
          <p>Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p><p className="muted">Founder: {SITE.owner}</p></div>
        <div className="card"><Form action="/api/contact" submit="Send message" success="Message sent."
          fields={[{ name: 'name', label: 'Your name', auto: 'name' }, { name: 'email', label: 'Email address', type: 'email', auto: 'email' }, { name: 'subject', label: 'Subject' }, { name: 'message', label: 'Message', type: 'textarea' }]} /></div>
      </div></section>
    </>
  );
}
