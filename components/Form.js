'use client';
import { useState } from 'react';
import Icon from './Icon';

export default function Form({ action, fields, submit, success, redirect, hidden = {}, footer }) {
  const [state, setState] = useState({ status: 'idle', msg: '' });
  const [shown, setShown] = useState({});

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState({ status: 'loading', msg: '' });
    let utm = {};
    try { utm = JSON.parse(localStorage.getItem('rx_utm') || '{}'); } catch {}
    try {
      const r = await fetch(action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, ...hidden, utm }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Something went wrong. Please try again.');
      setState({ status: 'ok', msg: j.message || success });
      if (redirect) setTimeout(() => { window.location.href = redirect; }, 900);
      else form.reset();
    } catch (err) {
      setState({ status: 'error', msg: err.message });
    }
  }

  const busy = state.status === 'loading';
  return (
    <form onSubmit={onSubmit} noValidate={false}>
      {state.status === 'ok' && <p className="msg ok" role="status">{state.msg}</p>}
      {state.status === 'error' && <p className="msg err" role="alert">{state.msg}</p>}
      {fields.map((f) => f.type === 'checkbox' ? (
        <div className="f chk" key={f.name}><label><input type="checkbox" name={f.name} required={f.required} /> <span>{f.label}</span></label></div>
      ) : (
        <div className="f" key={f.name}>
          <label htmlFor={f.name}>{f.label}</label>
          {f.type === 'phone' ? (
            <div className="phone">
              <select name="cc" aria-label="Country code" defaultValue="+91">{[['+91', 'IN'], ['+977', 'NP'], ['+880', 'BD'], ['+971', 'AE'], ['+65', 'SG'], ['+44', 'UK'], ['+1', 'US'], ['+61', 'AU']].map(([c, n]) => <option key={c} value={c}>{n} {c}</option>)}</select>
              <input id={f.name} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={15} />
            </div>
          ) : f.type === 'textarea' ? (
            <textarea id={f.name} name={f.name} rows={5} required maxLength={3000} />
          ) : f.type === 'password' ? (
            <div className="pw">
              <input id={f.name} name={f.name} type={shown[f.name] ? 'text' : 'password'} autoComplete={f.auto} required minLength={f.min} maxLength={72} />
              <button type="button" aria-label={shown[f.name] ? 'Hide password' : 'Show password'} onClick={() => setShown({ ...shown, [f.name]: !shown[f.name] })}>
                <Icon name={shown[f.name] ? 'eyeoff' : 'eye'} />
              </button>
            </div>
          ) : (
            <input id={f.name} name={f.name} type={f.type || 'text'} autoComplete={f.auto} required maxLength={254} />
          )}
          {f.hint && <small className="muted">{f.hint}</small>}
        </div>
      ))}
      <button className="btn" type="submit" disabled={busy} style={{ width: '100%' }}>
        {busy ? <><span className="spin" /> Please wait</> : submit}
      </button>
      {footer}
    </form>
  );
}
