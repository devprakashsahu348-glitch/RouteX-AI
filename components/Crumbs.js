import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Crumbs({ items }) {
  const all = [{ name: 'Home', path: '/' }, ...items];
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE.url + c.path })) };
  return (
    <nav className="crumbs wrap" aria-label="Breadcrumb">
      <ol>{all.map((c, i) => <li key={c.path}>{i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>)}</ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </nav>
  );
}
