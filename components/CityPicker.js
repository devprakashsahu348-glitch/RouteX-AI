'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';

const ORDER = { city: 0, station: 1, airport: 2 };
const ICON = { city: 'pin', station: 'train', airport: 'flight' };

function rank(o, q) {
  const l = o.label.toLowerCase(), c = o.city.toLowerCase(), k = (o.code || '').toLowerCase();
  if (l.startsWith(q) || k === q) return 0;
  if (c.startsWith(q)) return 1;
  if (l.split(/[\s(]+/).some((w) => w.startsWith(q))) return 2;
  return l.includes(q) || c.includes(q) || k.includes(q) ? 3 : -1;
}

export default function CityPicker({ id, name, label, options, popular, value = '', multi = false, placeholder = 'Choose a city', required = false, max = 4 }) {
  const [sel, setSel] = useState(multi ? value.split(',').map((s) => s.trim()).filter(Boolean) : value || '');
  const [via, setVia] = useState('');
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);
  const [act, setAct] = useState(0);
  const [right, setRight] = useState(false);
  const [up, setUp] = useState(false);
  const root = useRef(null), trig = useRef(null), input = useRef(null), list = useRef(null), panel = useRef(null);
  const cities = useMemo(() => options.filter((o) => o.type === 'city'), [options]);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s) return options.map((o) => ({ o, r: rank(o, s) })).filter((x) => x.r >= 0).sort((a, b) => a.r - b.r || ORDER[a.o.type] - ORDER[b.o.type] || a.o.label.localeCompare(b.o.label)).slice(0, 40).map((x) => x.o);
    if (all) return [...cities].sort((a, b) => a.label.localeCompare(b.label));
    return popular.map((p) => cities.find((c) => c.city === p)).filter(Boolean);
  }, [q, all, options, cities, popular]);

  const isSel = (o) => (multi ? sel.includes(o.city) : sel === o.city);
  const close = (focus = true) => { setOpen(false); setQ(''); setAll(false); setAct(0); if (focus) trig.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    const t = trig.current.getBoundingClientRect();
    setUp(window.innerHeight - t.bottom < 360 && t.top > window.innerHeight - t.bottom);
    setRight(false);
    requestAnimationFrame(() => {
      const r = panel.current?.getBoundingClientRect();
      if (r && r.right > window.innerWidth - 8) setRight(true);
      input.current?.focus();
    });
    const away = (e) => { if (!root.current?.contains(e.target)) close(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);

  useEffect(() => { list.current?.children[act]?.scrollIntoView?.({ block: 'nearest' }); }, [act]);

  function choose(o) {
    if (multi) { if (!sel.includes(o.city) && sel.length < max) setSel([...sel, o.city]); }
    else { setSel(o.city); setVia(o.type === 'city' ? '' : o.label); }
    close();
  }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAct((i) => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[act]) choose(items[act]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
  }

  return (
    <div className="cp" ref={root}>
      {multi && sel.length > 0 && (
        <div className="cp-chips">{sel.map((c) => <span className="chip" key={c}>{c}<button type="button" aria-label={`Remove ${c}`} onClick={() => setSel(sel.filter((x) => x !== c))}>×</button></span>)}</div>
      )}
      <input className="cp-proxy" name={name} value={multi ? sel.join(', ') : sel} required={required && !multi} readOnly tabIndex={-1} aria-hidden="true" />
      <div className="cp-field">
        <button type="button" id={id} ref={trig} className="cp-trigger" aria-haspopup="listbox" aria-expanded={open} disabled={multi && sel.length >= max} onClick={() => setOpen(!open)}>
          <Icon name="pin" />
          {multi ? <span className="cp-ph">{sel.length >= max ? `Maximum ${max} stops` : '+ Add a stop'}</span>
            : sel ? <span className="cp-val">{sel}{via && <small>{via}</small>}</span> : <span className="cp-ph">{placeholder}</span>}
        </button>
        {!multi && sel && <button type="button" className="cp-clear" aria-label={`Clear ${label}`} onClick={() => { setSel(''); setVia(''); trig.current?.focus(); }}>×</button>}
      </div>
      {open && (
        <>
          <div className="cp-back" onClick={() => close()} />
          <div ref={panel} className={`cp-panel${up ? ' up' : ''}${right ? ' r' : ''}`} role="dialog" aria-label={`Choose ${label}`}>
            <div className="cp-search">
              <Icon name="search" />
              <input ref={input} type="search" value={q} placeholder="Search city, station, airport" autoComplete="off" role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={items[act] ? `${id}-o${act}` : undefined}
                onChange={(e) => { setQ(e.target.value); setAct(0); }} onKeyDown={onKey} />
            </div>
            {!q && <p className="cp-head">{all ? 'All cities' : 'Popular cities'}</p>}
            <ul id={`${id}-list`} role="listbox" className="cp-list" ref={list}>
              {items.map((o, i) => (
                <li key={o.type + o.label + o.city} id={`${id}-o${i}`} role="option" aria-selected={isSel(o)} className={i === act ? 'act' : ''} onMouseEnter={() => setAct(i)} onClick={() => choose(o)}>
                  <Icon name={ICON[o.type]} />
                  <span><strong>{o.label}</strong>{o.sub && <small>{o.sub}</small>}</span>
                  {isSel(o) && <Icon name="check" className="tick" />}
                </li>
              ))}
              {!items.length && <li className="cp-empty" role="presentation">No match. Try another city, station or airport name.</li>}
            </ul>
            {!q && !all && <button type="button" className="cp-all" onClick={() => { setAll(true); setAct(0); }}>View all cities ({cities.length})</button>}
          </div>
        </>
      )}
    </div>
  );
}
