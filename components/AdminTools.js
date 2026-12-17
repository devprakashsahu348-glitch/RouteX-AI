'use client';
import { useState } from 'react';

async function send(url, method, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'Failed'); }
  location.reload();
}

export function ReportActions({ id, status, from, to, mode }) {
  const [err, setErr] = useState('');
  const [ask, setAsk] = useState(false);
  const [note, setNote] = useState('');
  const set = (s) => send('/api/admin/reports', 'PATCH', { id, status: s }).catch((e) => setErr(e.message));
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {[['investigating', 'Investigate'], ['resolved', 'Resolve'], ['rejected', 'Reject'], ['open', 'Reopen']].filter(([s]) => s !== (status === 'reviewed' ? 'investigating' : status)).map(([s, t]) => <button key={s} className="btn line" type="button" onClick={() => set(s)}>{t}</button>)}
      <button className="btn danger" type="button" onClick={() => setAsk(!ask)}>Confirm incorrect and hide</button>
      {ask && (
        <div style={{ flexBasis: '100%', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why is it incorrect? (evidence, at least 10 characters)" maxLength={200} aria-label="Reason" style={{ flex: '1 1 260px' }} />
          <button className="btn danger" type="button" onClick={() => send('/api/admin/block', 'POST', { from, to, mode, note, reportId: id, action: 'block' }).catch((e) => setErr(e.message))}>Hide this connection</button>
        </div>)}
      {err && <span className="msg err">{err}</span>}
    </div>
  );
}

export function VerifyForm({ cities, modes }) {
  const [err, setErr] = useState('');
  return (
    <form className="row2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' }} onSubmit={(e) => { e.preventDefault(); setErr(''); const d = Object.fromEntries(new FormData(e.currentTarget)); send('/api/admin/verify', 'POST', { ...d, action: 'verify' }).catch((x) => setErr(x.message)); }}>
      <select name="from" aria-label="From city" required>{cities.map((c) => <option key={c}>{c}</option>)}</select>
      <select name="to" aria-label="To city" required defaultValue={cities[1]}>{cities.map((c) => <option key={c}>{c}</option>)}</select>
      <select name="mode" aria-label="Transport type">{modes.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <input name="note" placeholder="Evidence: how and where you checked it" required minLength={10} maxLength={200} aria-label="Evidence" />
      <button className="btn" type="submit">Mark verified</button>
      {err && <p className="msg err">{err}</p>}
    </form>
  );
}

export function Unverify({ from, to, mode }) {
  return <button className="btn line" type="button" onClick={() => send('/api/admin/verify', 'POST', { from, to, mode, action: 'unverify' })}>Remove</button>;
}

export function Unblock({ from, to, mode }) {
  return <button className="btn line" type="button" onClick={() => send('/api/admin/block', 'POST', { from, to, mode, action: 'unblock' })}>Restore</button>;
}
