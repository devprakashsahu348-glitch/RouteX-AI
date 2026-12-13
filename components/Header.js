'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { PAGES } from '@/lib/site';

export default function Header({ user }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [q, setQ] = useState('');
  const dlg = useRef(null);
  const confirm = useRef(null);

  useEffect(() => { setDark(document.documentElement.dataset.theme === 'dark'); }, []);
  useEffect(() => { setOpen(false); dlg.current?.open && dlg.current.close(); }, [path]);

  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('rx_theme', next); } catch {}
    setDark(!dark);
  }
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  }
  const results = PAGES.filter((p) => (p.title + ' ' + p.desc).toLowerCase().includes(q.toLowerCase()));
  const link = (href, label) => <Link href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>;

  return (
    <header className="top">
      <div className="wrap bar">
        <Link href="/" className="brand" aria-label="RouteX AI home">
          <Image src="/logo-mark.webp" alt="RouteX AI pin and mountain logo" width={40} height={40} priority />
          <span>Route<b>X</b> AI</span>
        </Link>
        <button className="ib burger" aria-label="Menu" aria-expanded={open} aria-controls="mainnav" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav className={`main${open ? ' open' : ''}`} id="mainnav" aria-label="Main">
          {link('/plan', 'Plan a journey')}{link('/about', 'About')}{link('/faq', 'FAQ')}{link('/contact', 'Contact')}
          {user ? <>{link('/dashboard', 'My trips')}<button className="linkbtn" onClick={() => confirm.current.showModal()}>Log out</button></> : <>{link('/login', 'Log in')}<Link className="btn" href="/signup">Sign up</Link></>}
          <button className="ib" aria-label="Search the site" onClick={() => dlg.current.showModal()}><Icon name="search" /></button>
          <button className="ib" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle}><Icon name={dark ? 'sun' : 'moon'} /></button>
        </nav>
      </div>
      <dialog ref={dlg} className="srch" aria-label="Search">
        <input autoFocus type="search" placeholder="Search pages" aria-label="Search pages" value={q} onChange={(e) => setQ(e.target.value)} />
        <ul>{results.length ? results.map((p) => <li key={p.path}><Link href={p.path}><strong>{p.title}</strong><br /><span className="muted sm">{p.desc}</span></Link></li>) : <li className="muted">No pages match. Try “plan” or “cookies”.</li>}</ul>
        <p style={{ marginTop: 12 }}><button className="btn line" onClick={() => dlg.current.close()}>Close</button></p>
      </dialog>
      <dialog ref={confirm}>
        <h2>Log out?</h2>
        <p>You will need to log in again to see your saved trips.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn danger" onClick={logout}>Log out</button>
          <button className="btn line" onClick={() => confirm.current.close()}>Stay logged in</button>
        </div>
      </dialog>
    </header>
  );
}
