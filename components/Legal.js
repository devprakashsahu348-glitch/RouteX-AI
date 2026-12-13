import Crumbs from './Crumbs';
import { SITE } from '@/lib/site';
export default function Legal({ title, path, children }) {
  return (<><Crumbs items={[{ name: title, path }]} /><section className="sec" style={{ paddingTop: 24 }}><div className="wrap prose">
    <h1>{title}</h1><p className="muted">Last updated {SITE.updated}</p>{children}
    <p>Questions: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
  </div></section></>);
}
