import { redirect } from 'next/navigation';
import Icon from '@/components/Icon';
import Planner from '@/components/Planner';
import RouteMap from '@/components/RouteMap';
import Crumbs from '@/components/Crumbs';
import { CopyButton, SaveTrip } from '@/components/Small';
import { getSession } from '@/lib/auth';
import { CITIES, MODES, findRoutes, suggest, pick, fmtHours, inr, matchCity } from '@/lib/routes';
import { meta } from '@/lib/site';

export const metadata = meta('Plan a journey', 'Enter your start, destination, extra stops, dates and budget. RouteX AI compares cheapest, fastest and connecting routes by train, bus, flight and ferry.', '/plan', true);

function Route({ label, r, n }) {
  return (
    <article className="route">
      <header><h3 style={{ margin: 0 }}><span className="tag">{label}</span></h3><div><span className="stat">{inr(r.fare * n)}</span> <span className="muted sm">for {n} traveller{n > 1 ? 's' : ''} · {fmtHours(r.hours)} · {r.transfers} transfer{r.transfers === 1 ? '' : 's'}</span></div></header>
      <RouteMap legs={r.legs} label="Route" />
      {r.legs.map((l, i) => (
        <div className="leg" key={i}>
          <Icon name={l.mode} />
          <span><strong>{l.from} to {l.to}</strong><br /><span className="muted sm">{MODES[l.mode]} · about {l.km} km</span></span>
          <span><strong>{inr(l.fare)}</strong> each<br /><span className="muted sm">{fmtHours(l.hours)}</span></span>
        </div>
      ))}
      <p className="muted sm" style={{ margin: '8px 0 0' }}>Estimate. Availability not confirmed: check that the service runs on your date, and confirm seats and fares with the official operator before you book. Includes about 3h wait per transfer.</p>
    </article>
  );
}

export default async function Plan({ searchParams }) {
  const sp = searchParams, session = await getSession();
  if (!session) redirect('/login?next=' + encodeURIComponent('/plan?' + new URLSearchParams(sp).toString()));
  const from = matchCity(sp.from), to = matchCity(sp.to);
  const stopText = (sp.stops || '').split(',').map((s) => s.trim()).filter(Boolean);
  const stops = stopText.map(matchCity).filter(Boolean);
  const unknown = [sp.from && !from && sp.from, sp.to && !to && sp.to, ...stopText.filter((s) => !matchCity(s))].filter(Boolean);
  const n = Math.min(9, Math.max(1, parseInt(sp.n) || 1)), budget = parseInt(sp.budget) || 0, pref = ['cheapest', 'fastest', 'comfortable', 'fewest'].includes(sp.pref) ? sp.pref : 'cheapest';
  const ok = from && to && from !== to && unknown.length === 0;

  let body = null;
  if (ok) {
    const out = suggest(findRoutes(from, to), pref);
    const back = suggest(findRoutes(to, from), pref);
    const seq = [from, ...stops, to];
    const extra = [];
    for (let i = 0; i < seq.length - 2; i++) { const a = seq[i], b = seq[i + 1]; extra.push({ a, b, r: pick(findRoutes(a, b, 3), pref) }); }
    // With stops, the outbound plan is the chain of legs ending at the destination
    const lastLeg = stops.length ? pick(findRoutes(seq[seq.length - 2], to, 3), pref) : null;
    const chain = stops.length ? [...extra, { a: seq[seq.length - 2], b: to, r: lastLeg }] : [];
    const goFare = stops.length ? chain.reduce((s, c) => s + (c.r?.fare || 0), 0) : out[0]?.route.fare || 0;
    const backFare = back[0]?.route.fare || 0;
    let days = 5;
    if (sp.date && sp.back) { const d = Math.round((new Date(sp.back) - new Date(sp.date)) / 864e5); if (d >= 1 && d <= 60) days = d; }
    const stay = [...stops, to];
    const nights = Object.fromEntries(stay.map((c) => [c, 1])); nights[to] = Math.max(1, days - stops.length);
    const totalNights = Object.values(nights).reduce((a, b) => a + b, 0);
    const rooms = Math.ceil(n / 2), hotel = totalNights * rooms * 1500, food = (totalNights + 1) * n * 600;
    const transport = (goFare + backFare) * n, total = transport + hotel + food;
    const mapOut = stops.length ? chain.flatMap((c) => c.r?.legs || []) : out[0]?.route.legs || [];
    const mapBack = back[0]?.route.legs || [];
    const title = `${from} to ${to}${stops.length ? ' via ' + stops.join(', ') : ''}`;
    const url = '/plan?' + new URLSearchParams(Object.fromEntries(Object.entries({ from, to, stops: stops.join(', '), date: sp.date, back: sp.back, n, budget: budget || '', pref }).filter(([, v]) => v))).toString();
    const summary = `${title}. ${n} traveller(s). Transport about ${inr(transport)}, stay about ${inr(hotel)}, food about ${inr(food)}. Total about ${inr(total)}. Estimates only.`;
    body = (
      <>
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ marginBottom: 6 }}>{title}</h2>
          <div className="grid g4">
            <div><span className="muted sm">Transport (both ways)</span><div className="stat">{inr(transport)}</div></div>
            <div><span className="muted sm">Stay, {totalNights} night{totalNights > 1 ? 's' : ''}</span><div className="stat">{inr(hotel)}</div></div>
            <div><span className="muted sm">Food</span><div className="stat">{inr(food)}</div></div>
            <div><span className="muted sm">Estimated total</span><div className="stat">{inr(total)}</div></div>
          </div>
          {budget > 0 && <p className={`msg ${total <= budget ? 'ok' : 'err'}`} style={{ marginTop: 14 }}>{total <= budget ? `Within your ${inr(budget)} budget by about ${inr(budget - total)}.` : `Over your ${inr(budget)} budget by about ${inr(total - budget)}. Try the lowest cost option or fewer nights.`}</p>}
          <p className="muted sm">Stay assumes ₹1,500 per room per night (two share a room) and food at ₹600 per person per day. All figures are estimates.</p>
          <h3 style={{ marginTop: 18 }}>Your trip on the map</h3>
          <RouteMap legs={mapOut} back={mapBack} label="Trip overview" />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><CopyButton text={summary} /><SaveTrip title={title} url={url} summary={summary} loggedIn={!!session} /><button className="btn line noprint" data-print>Print</button></div>
        </div>

        <h2>{stops.length ? 'Leg by leg to your destination' : `Getting to ${to}`}</h2>
        {stops.length ? chain.map((c, i) => c.r ? <Route key={i} label={`Leg ${i + 1}: ${c.a} to ${c.b}`} r={c.r} n={n} /> : <p key={i} className="msg err">No route found from {c.a} to {c.b}.</p>) : out.length ? out.map((o) => <Route key={o.label} label={o.label} r={o.route} n={n} />) : <p className="msg err">No connected route found within four legs. Try a nearby city.</p>}

        <h2 style={{ marginTop: 32 }}>Coming home from {to}</h2>
        <p className="muted">Searched on its own, so it can differ from the outward trip.</p>
        {back.map((o) => <Route key={o.label} label={o.label} r={o.route} n={n} />)}

        <h2 style={{ marginTop: 32 }}>Stay plan</h2>
        <div className="tablewrap"><table><thead><tr><th>City</th><th>Nights</th><th>Places to see</th></tr></thead><tbody>
          {stay.map((c) => <tr key={c}><td>{c}</td><td>{nights[c]}</td><td>{CITIES[c][3]}</td></tr>)}
        </tbody></table></div>
        <script dangerouslySetInnerHTML={{ __html: "document.querySelectorAll('[data-print]').forEach(function(b){b.onclick=function(){window.print()}})" }} />
      </>
    );
  } else if (sp.from || sp.to) {
    body = (
      <div className="msg err" role="alert">
        {unknown.length ? `We do not cover ${unknown.join(', ')} yet. Pick a city from the list in the form.` : from && from === to ? 'Start and destination are the same city.' : 'Enter both a start and a destination.'}
        <br />Cities covered: {Object.keys(CITIES).join(', ')}.
      </div>
    );
  }

  return (
    <>
      <Crumbs items={[{ name: 'Plan a journey', path: '/plan' }]} />
      <section className="sec" style={{ paddingTop: 24 }}>
        <div className="wrap">
          <h1>Plan your journey</h1>
          <p className="lead">Fares and times are estimates from distance. Always confirm seats on the official site before you travel.</p>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(280px,360px) minmax(0,1fr)', alignItems: 'start' }} data-plan>
            <div className="noprint"><Planner v={{ from: sp.from, to: sp.to, stops: sp.stops, date: sp.date, back: sp.back, n: sp.n, budget: sp.budget, pref }} /></div>
            <div style={{ minWidth: 0 }}>{body || <div className="card"><h2>Where to?</h2><p className="muted">Fill in the form and your routes will appear here. Try Bhubaneswar to Rameswaram, or Siliguri to Kanyakumari.</p></div>}</div>
          </div>
        </div>
      </section>
    </>
  );
}
