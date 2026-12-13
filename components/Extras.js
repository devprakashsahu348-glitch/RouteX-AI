'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';

export default function Extras({ email, whatsapp, ga }) {
  const [p, setP] = useState(0);
  const [top, setTop] = useState(false);
  const [menu, setMenu] = useState(false);
  const [consent, setConsent] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setP(h.scrollHeight - h.clientHeight > 0 ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0);
      setTop(h.scrollTop > 500);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      const u = new URLSearchParams(location.search), utm = {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => u.get(k) && (utm[k] = u.get(k).slice(0, 100)));
      if (Object.keys(utm).length) localStorage.setItem('rx_utm', JSON.stringify(utm));
      const c = localStorage.getItem('rx_consent');
      setConsent(!!c);
      if (c === 'all') loadGa();
    } catch { setConsent(true); }
  }, []);

  function loadGa() {
    if (!ga || window.gtag) return;
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ga}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', ga, { anonymize_ip: true });
  }
  function choose(v) { try { localStorage.setItem('rx_consent', v); } catch {} setConsent(true); if (v === 'all') loadGa(); }

  return (
    <>
      <div className="progress" style={{ width: `${p}%` }} role="presentation" />
      <div className="fabs">
        {menu && (
          <div className="pop">
            <a href={`mailto:${email}`}><Icon name="mail" /> Email us</a>
            {whatsapp && <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi RouteX AI, I need help with my trip.')}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" /> WhatsApp</a>}
            <a href="/contact"><Icon name="pin" /> Contact form</a>
          </div>
        )}
        <button className={`fab t${top ? ' show' : ''}`} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Icon name="up" /></button>
        <button className="fab c" aria-label="Contact us" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'chat'} /></button>
      </div>
      {!consent && (
        <div className="cookie" role="dialog" aria-label="Cookie notice">
          <p>We use essential cookies to keep you logged in, and optional analytics cookies to improve RouteX AI. <a href="/cookies">Cookie policy</a></p>
          <button className="btn" onClick={() => choose('all')}>Accept all</button>
          <button className="btn line" style={{ color: '#fff' }} onClick={() => choose('essential')}>Essential only</button>
        </div>
      )}
    </>
  );
}
