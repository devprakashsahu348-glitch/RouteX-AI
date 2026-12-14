import { SITE, PAGES } from '@/lib/site';
export default function sitemap() {
  const skip = ['/login', '/signup', '/plan'];
  return PAGES.filter((p) => !skip.includes(p.path)).map((p) => ({ url: SITE.url + p.path, lastModified: new Date('2026-12-13'), changeFrequency: p.path === '/' ? 'weekly' : 'monthly', priority: p.path === '/' ? 1 : 0.7 }));
}
