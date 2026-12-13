import './globals.css';
import Header from '@/components/Header';
import Extras from '@/components/Extras';
import Link from 'next/link';
import Image from 'next/image';
import { getSession } from '@/lib/auth';
import { SITE, meta } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(SITE.url),
  ...meta('RouteX AI', 'RouteX AI is a smart travel planner that finds the cheapest, fastest and most practical way to any destination in India, combining trains, buses, flights and ferries.', '/'),
  title: { default: 'RouteX AI: Smart Travel Planner for India', template: '%s | RouteX AI' },
  applicationName: SITE.name,
  authors: [{ name: SITE.owner }],
  creator: SITE.owner,
};
export const viewport = { themeColor: '#0A2463', width: 'device-width', initialScale: 1 };

const org = {
  '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url, logo: `${SITE.url}/logo-full.webp`,
  founder: { '@type': 'Person', name: SITE.owner }, email: SITE.email, slogan: SITE.tagline,
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SITE.email, availableLanguage: ['English', 'Hindi'] },
};
const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/plan?to={to}`, 'query-input': 'required name=to' } };
const themeScript = `try{var t=localStorage.getItem('rx_theme');if(!t&&matchMedia('(prefers-color-scheme: dark)').matches)t='dark';if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }) {
  const s = await getSession();
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([org, site]) }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header user={s ? { name: s.name } : null} />
        <main id="main">{children}</main>
        <footer className="foot">
          <div className="wrap grid g3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
            <div>
              <Image src="/logo-mark.webp" alt="RouteX AI logo mark" width={48} height={48} />
              <p style={{ marginTop: 10 }}><strong>RouteX AI</strong><br />{SITE.tagline}</p>
              <p className="sm">Contact: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
            </div>
            <div><h2>Explore</h2><ul><li><Link href="/plan">Plan a journey</Link></li><li><Link href="/about">About</Link></li><li><Link href="/faq">FAQ</Link></li><li><Link href="/contact">Contact</Link></li></ul></div>
            <div><h2>Account</h2><ul><li><Link href="/login">Log in</Link></li><li><Link href="/signup">Create account</Link></li><li><Link href="/dashboard">My trips</Link></li></ul></div>
            <div><h2>Legal</h2><ul><li><Link href="/privacy">Privacy policy</Link></li><li><Link href="/cookies">Cookie policy</Link></li><li><Link href="/terms">Terms and conditions</Link></li></ul></div>
          </div>
          <div className="wrap small"><p>© {new Date().getFullYear()} {SITE.name}. All rights reserved by {SITE.owner}. Last updated {SITE.updated}.</p></div>
        </footer>
        <Extras email={SITE.email} whatsapp={SITE.whatsapp} ga={SITE.ga} />
      </body>
    </html>
  );
}
