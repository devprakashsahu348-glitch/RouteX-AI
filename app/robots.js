import { SITE } from '@/lib/site';
export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/dashboard', '/plan', '/reset-password'] }], sitemap: `${SITE.url}/sitemap.xml`, host: SITE.url };
}
