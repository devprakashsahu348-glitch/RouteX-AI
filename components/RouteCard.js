import Icon from './Icon';
import RouteMap from './RouteMap';
import ReportButton from './ReportButton';
import { CITIES, MODES, fmtHours, inr, linkKey } from '@/lib/routes';

const CONF = { verified: 'Verified connection', estimated: 'Estimated connection', reported: 'Reported: may be incorrect' };

export default function RouteCard({ label, r, n, note, conf = {} }) {
  const modes = [...new Set(r.legs.map((l) => l.mode))];
  const live = r.legs.some((l) => l.live);
  const st = r.legs.map((l) => conf[linkKey(l.from, l.to, l.mode)] || 'estimated');
  const overall = st.includes('reported') ? 'reported' : st.every((x) => x === 'verified') ? 'verified' : 'estimated';
  return (
    <article className="route">
      <header>
        <div><span className="tag">{label}</span>{note && <span className="chip good">{note}</span>}</div>
        <div className="right"><span className="stat">{inr(r.fare * n)}</span><span className="muted sm"> for {n} traveller{n > 1 ? 's' : ''}</span></div>
      </header>
      <div className="chips">
        <span className={`chip conf ${overall}`}><i />{CONF[overall]}</span>
        <span className="chip"><Icon name="route" /> {fmtHours(r.hours)}</span>
        <span className="chip">{r.transfers === 0 ? 'Direct' : `${r.transfers} change${r.transfers > 1 ? 's' : ''}`}</span>
        {modes.map((m) => <span className="chip" key={m}><Icon name={m} /> {MODES[m]}</span>)}
        <span className={`chip ${live ? 'live' : 'est'}`}>{live ? 'LIVE FARE (flights)' : 'ESTIMATED FARE'}</span>
        <span className="chip est">AVAILABILITY NOT CONFIRMED</span>
      </div>
      <RouteMap legs={r.legs} label="Route" maxH={300} />
      <ol className="tl">
        {r.legs.map((l, i) => (
          <li key={i}>
            {i > 0 && <p className="wait">Change at {l.from} · about 3h wait · idea: {CITIES[l.from][3].split(',')[0]} · <a href={`/plan?from=${encodeURIComponent(l.from)}&to=${encodeURIComponent(r.legs[r.legs.length - 1].to)}&n=${n}`}>Missed it? Re-plan from here</a></p>}
            <div className="legwrap"><span className={`dot leg-${l.mode}f`}><Icon name={l.mode} /></span>
              <div className="legrow">
                <div><strong>{l.from} to {l.to}</strong><br /><span className="muted sm">{MODES[l.mode]} · about {l.km} km · {fmtHours(l.hours)}</span><br /><span className={`conf sm ${st[i]}`}><i />{CONF[st[i]]}</span></div>
                <div className="right"><strong>{inr(l.fare)}</strong> <span className="muted sm">each</span><br /><span className={`badge ${l.live ? 'live' : 'estimated'}`}>{l.live ? 'LIVE' : 'ESTIMATED'}</span></div>
              </div></div>
          </li>
        ))}
      </ol>
      <p className="disclaimer"><strong>ESTIMATED</strong> fares and times are worked out from distance, not read from a timetable, and availability is never confirmed here. Only fares marked <strong>LIVE</strong> come from a live price check. Check that the service runs on your date and that seats are available with the official operator before you book.</p>
      <ReportButton legs={r.legs} />
    </article>
  );
}
