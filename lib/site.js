export const SITE = {
  name: 'RouteX AI',
  tagline: 'Every Destination Has a Way.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  email: 'devprakashsahu348@gmail.com',
  owner: 'Dev Prakash Sahu',
  updated: '13 December 2026',
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, ''),
  ga: process.env.NEXT_PUBLIC_GA_ID || '',
};

export const PAGES = [
  { path: '/', title: 'Home', desc: 'Plan a complete journey across trains, buses, flights and ferries.' },
  { path: '/plan', title: 'Plan a journey', desc: 'Enter where you are going and see cheapest, fastest and smart alternative routes.' },
  { path: '/about', title: 'About RouteX AI', desc: 'Why RouteX AI exists and how route estimates are made.' },
  { path: '/faq', title: 'FAQ', desc: 'Answers about fares, availability, accounts and booking.' },
  { path: '/contact', title: 'Contact', desc: 'Send a message to the RouteX AI team.' },
  { path: '/login', title: 'Log in', desc: 'Access your saved trips.' },
  { path: '/signup', title: 'Create account', desc: 'Sign up to save journeys.' },
  { path: '/privacy', title: 'Privacy policy', desc: 'What data we collect and why.' },
  { path: '/cookies', title: 'Cookie policy', desc: 'Cookies used on RouteX AI.' },
  { path: '/terms', title: 'Terms and conditions', desc: 'Rules for using RouteX AI.' },
];

export const FAQ = [
  ['How does RouteX AI find a route when there is no direct train?', 'It treats every city as a point on a map and every train, bus, flight or ferry as a link between two points. It then searches up to four connected legs and ranks the results by cost, time, comfort and number of transfers.'],
  ['Are the fares and seat availability live?', 'Train, bus and ship fares and all seat availability are estimates built from distance, and are labelled that way. Flight fares are marked Live when a live price check returns one. Always confirm with the official operator before you book.'],
  ['Can I plan a return trip by a different route?', 'Yes. The return journey is searched on its own, so it can use different cities and different transport from the outbound trip.'],
  ['Can I add more cities to my trip?', 'Yes. Type extra stops separated by commas. RouteX AI plans each leg and shows nights, sights and a combined budget estimate.'],
  ['Do I need an account?', 'Yes. A free account is needed to plan journeys. Sign up with your name, email and mobile number, then log in to use the planner and save trips.'],
  ['Does RouteX AI sell tickets?', 'No. You book with the official operator, so you never pay RouteX AI.'],
];

export function meta(title, description, path = '/', noindex = false) {
  const full = title === SITE.name ? title : `${title} | ${SITE.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: full, description, url: path, siteName: SITE.name, type: 'website', locale: 'en_IN',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'RouteX AI logo with train, bus, plane and ship icons' }],
    },
    twitter: { card: 'summary_large_image', title: full, description, images: ['/og.png'] },
  };
}
