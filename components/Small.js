'use client';
import { useRef, useState } from 'react';
import Icon from './Icon';

export function CopyButton({ text, label = 'Copy summary' }) {
  const [done, setDone] = useState(false);
  return (
    <button className="btn line noprint" type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch {} }}>
      <Icon name={done ? 'check' : 'copy'} /> {done ? 'Copied' : label}
    </button>
  );
}

export function SaveTrip({ title, url, summary, loggedIn }) {
  const [s, setS] = useState('');
  if (!loggedIn) return <a className="btn line noprint" href={`/login?next=${encodeURIComponent(url)}`}>Log in to save this trip</a>;
  return (
    <>
      <button className="btn line noprint" type="button" disabled={s === 'saving' || s === 'saved'} onClick={async () => {
        setS('saving');
        const r = await fetch('/api/trips', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, url, summary }) });
        setS(r.ok ? 'saved' : 'error');
      }}>{s === 'saving' ? <><span className="spin" /> Saving</> : s === 'saved' ? 'Saved to My trips' : 'Save this trip'}</button>
      {s === 'error' && <span className="msg err" role="alert" style={{ marginLeft: 8 }}>Could not save. Try again.</span>}
    </>
  );
}

export function DeleteTrip({ id }) {
  const d = useRef(null);
  return (
    <>
      <button className="btn line" onClick={() => d.current.showModal()}>Delete</button>
      <dialog ref={d}>
        <h2>Delete this trip?</h2>
        <p>This removes it from My trips. You can plan it again at any time.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn danger" onClick={async () => { await fetch(`/api/trips?id=${id}`, { method: 'DELETE' }); location.reload(); }}>Delete trip</button>
          <button className="btn line" onClick={() => d.current.close()}>Keep it</button>
        </div>
      </dialog>
    </>
  );
}
