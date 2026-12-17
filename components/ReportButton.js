'use client';
import { useRef, useState } from 'react';

const KINDS = [['connection', 'This connection does not exist'], ['station', 'A station or stop is unavailable or wrong'], ['info', 'Fare, time or distance is wrong'], ['other', 'Something else']];

export default function ReportButton({ legs }) {
  const dlg = useRef(null);
  const [st, setSt] = useState({ s: 'idle', m: '' });
  async function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const [from, to, mode] = d.leg.split('|');
    setSt({ s: 'loading', m: '' });
    try {
      const r = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to, mode, kind: d.kind, description: d.description, page: location.pathname + location.search }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not send. Try again.');
      setSt({ s: 'ok', m: j.message });
    } catch (err) { setSt({ s: 'error', m: err.message }); }
  }
  return (
    <>
      <button type="button" className="btn line noprint" onClick={() => { setSt({ s: 'idle', m: '' }); dlg.current.showModal(); }}>Report a wrong route</button>
      <dialog ref={dlg}>
        <h2>Report a wrong route</h2>
        <p className="muted sm">Help us fix mistakes. A reviewer checks every report.</p>
        {st.s === 'ok' ? <><p className="msg ok" role="status">{st.m}</p><button className="btn" onClick={() => dlg.current.close()}>Close</button></> : (
          <form onSubmit={submit}>
            {st.s === 'error' && <p className="msg err" role="alert">{st.m}</p>}
            <div className="f"><label htmlFor="rl">Which part is wrong?</label>
              <select id="rl" name="leg" required>{legs.map((l) => <option key={l.from + l.to + l.mode} value={`${l.from}|${l.to}|${l.mode}`}>{l.from} to {l.to} ({l.mode})</option>)}</select></div>
            <div className="f"><label htmlFor="rk">What is the problem?</label>
              <select id="rk" name="kind" required>{KINDS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
            <div className="f"><label htmlFor="rd">Details (optional)</label><textarea id="rd" name="description" rows={3} maxLength={600} /></div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn" type="submit" disabled={st.s === 'loading'}>{st.s === 'loading' ? <><span className="spin" /> Sending</> : 'Send report'}</button>
              <button className="btn line" type="button" onClick={() => dlg.current.close()}>Cancel</button>
            </div>
          </form>)}
      </dialog>
    </>
  );
}
