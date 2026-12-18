import { redirect } from 'next/navigation';
import Link from 'next/link';
import Planner from '@/components/Planner';
import Crumbs from '@/components/Crumbs';
import RouteMap from '@/components/RouteMap';
import RouteCard from '@/components/RouteCard';
import Legend from '@/components/Legend';
import { CopyButton, SaveTrip } from '@/components/Small';
import { getSession } from '@/lib/auth';
import { ready } from '@/lib/db';
import { CITIES, linkKey, findRoutes, suggest, pick, fmtHours, inr, matchCity, stationsFor, alongRoute } from '@/lib/routes';
import { flightFare, liveEnabled } from '@/lib/live';
import { meta } from '@/lib/site';

export const metadata = meta('Plan a journey', 'Enter your start, destination, extra stops, dates and budget. RouteX AI compares cheapest, fastest and connecting routes by train, bus, flight and ferry.', '/plan', true);
const PREFS = ['cheapest', 'fastest', 'comfortable', 'fewest'];

async function loadConf() {
  const empty = { conf: {}, intel: { blocked: new Set(), reports: {}, verified: new Set() } };
  try {
    const sql = await ready();
    const v = await sql`SELECT from_city, to_city, mode FROM verified_links`;
    const r = await sql`SELECT from_city, to_city, mode, count(DISTINCT COALESCE(user_id, -id))::int AS n FROM route_reports WHERE status IN ('open', 'investigating', 'reviewed') GROUP BY 1, 2, 3`;
    const bl = await sql`SELECT from_city, to_city, mode FROM blocked_links`;
    const conf = {}, reports = {}, verified = new Set(), blocked = new Set();
    v.forEach((x) => { const k = linkKey(x.from_city, x.to_city, x.mode); conf[k] = 'verified'; verified.add(k); });
    r.forEach((x) => { const k = linkKey(x.from_city, x.to_city, x.mode); conf[k] = 'reported'; reports[k] = (reports[k] || 0) + x.n; });
    bl.forEach((x) => blocked.add(linkKey(x.from_city, x.to_city, x.mode)));
    return { conf, intel: { blocked, reports, verified } };
  } catch { return empty; }
}

async function liveMap(sets, n) {
  const map = {};
  if (!liveEnabled()) return map;
  const jobs = new Map();
  for (const { routes, date } of sets) {
    if (!date) continue;
    for (const o of routes) for (const l of o.route.legs) {
      const k = `${l.from}|${l.to}|${date}`;
      if (l.mode === 'flight' && !jobs.has(k) && jobs.size < 8) jobs.set(k, [l.from, l.to, date]);
    }
  }
  await Promise.all([...jobs].map(async ([k, [a, b, d]]) => { const f = await flightFare(a, b, d, n); if (f) map[k] = f; }));
  return map;
}
function withLive(route, map, date) {
  if (!date) return route;
  let any = false;
  const legs = route.legs.map((l) => { const f = l.mode === 'flight' && map[`${l.from}|${l.to}|${date}`]; if (f) { any = true; return { ...l, fare: f, live: true }; } return l; });
  return any ? { ...route, legs, fare: legs.reduce((s, l) => s + l.fare, 0) } : route;
}

export default async function Plan({ searchParams }) {
  const sp = searchParams, session = await getSession();
  if (!session) redirect('/login?next=' + encodeURIComponent('/plan?' + new URLSearchParams(sp).toString()));
  const from = matchCity(sp.from), to = matchCity(sp.to);
  const stopText = (sp.stops || '').split(',').map((s) => s.trim()).filter(Boolean);
  const stops = stopText.map(matchCity).filter(Boolean);
  const unknown = [sp.from && !from && sp.from, sp.to && !to && sp.to, ...stopText.filter((s) => !matchCity(s))].filter(Boolean);
  const n = Math.min(9, Math.max(1, parseInt(sp.n) || 1)), budget = Math.max(0, parseInt(sp.budget) || 0), pref = PREFS.includes(sp.pref) ? sp.pref : 'cheapest';
  const dateErr = sp.date && sp.back && new Date(sp.back) < new Date(sp.date) ? 'The return date is before the departure date.' : '';
  const budgetErr = parseInt(sp.budget) < 0 ? 'The budget cannot be negative.' : '';
  const ok = from && to && from !== to && unknown.length === 0 && !dateErr && !budgetErr;
  const q = (extra) => '/plan?' + new URLSearchParams(Object.fromEntries(Object.entries({ from, to, stops: extra.join(', '), date: sp.date, back: sp.back, n, budget: budget || '', pref }).filter(([, v]) => v))).toString();

  let body = null;
  if (ok) {
    const { conf, intel } = await loadConf();
    let out = suggest(findRoutes(from, to, 4, intel), pref);
    let back = suggest(findRoutes(to, from, 4, intel), 'cheapest');
    const lm = await liveMap([{ routes: out, date: sp.date }, { routes: back, date: sp.back }], n);
    out = out.map((o) => ({ ...o, route: withLive(o.route, lm, sp.date) }));
    back = back.map((o) => ({ ...o, route: withLive(o.route, lm, sp.back) }));

    const seq = [from, ...stops, to];
    const chain = stops.length ? seq.slice(0, -1).map((a, i) => ({ a, b: seq[i + 1], r: pick(findRoutes(a, seq[i + 1], 3, intel), pref) })) : [];
    const goFare = stops.length ? chain.reduce((s, c) => s + (c.r?.fare || 0), 0) : out[0]?.route.fare || 0;
    const retFare = back[0]?.route.fare || 0;
    const sameWay = out[0]?.route.fare || 0;
    const mapOut = stops.length ? chain.flatMap((c) => c.r?.legs || []) : out[0]?.route.legs || [];
    const mapBack = back[0]?.route.legs || [];

    let days = 5;
    if (sp.date && sp.back) { const d = Math.round((new Date(sp.back) - new Date(sp.date)) / 864e5); if (d >= 1 && d <= 60) days = d; }
    const stay = [...stops, to];
    const nights = Object.fromEntries(stay.map((c) => [c, 1])); nights[to] = Math.max(1, days - stops.length);
    const totalNights = Object.values(nights).reduce((a, b) => a + b, 0);
    const rooms = Math.ceil(n / 2), nightCost = rooms * 1500 + n * 1100;
    const hotel = totalNights * rooms * 1500, food = (totalNights + 1) * n * 600;
    const extras = (totalNights + 1) * n * 300 + totalNights * n * 200;
    const withBuf = (t) => Math.round((t + hotel + food + extras) * 1.1);
    const transport = (goFare + retFare) * n, total = withBuf(transport);

    const rows = stops.length ? [] : out.map((o) => ({ label: o.label, route: o.route, total: withBuf((o.route.fare + retFare) * n), transport: (o.route.fare + retFare) * n }));
    const cheapest = rows.length ? rows.reduce((a, b) => (b.total < a.total ? b : a)) : null;
    const tips = [];
    if (budget > 0) {
      if (total <= budget) tips.push(`You are within budget with about ${inr(budget - total)} to spare.`);
      else if (cheapest && cheapest.total <= budget) tips.push(`Choose “${cheapest.label}” to fit your budget: ${inr(cheapest.total)} in total.`);
      else tips.push(`Over budget by about ${inr(total - budget)}. Each night you remove saves about ${inr(nightCost)}${cheapest ? `, and the cheapest route totals ${inr(cheapest.total)}` : ''}.`);
    }

    const title = `${from} to ${to}${stops.length ? ' via ' + stops.join(', ') : ''}`;
    const url = q(stops);
    const summary = `${title}. ${n} traveller(s). Transport about ${inr(transport)}, stay about ${inr(hotel)}, food, local travel and tickets about ${inr(food + extras)}. Total with a 10% buffer about ${inr(total)}. Estimates unless marked Live.`;
    const detours = alongRoute(mapOut, [from, to, ...stops]);
    const saved = sameWay - retFare;
    const stn = [[from, stationsFor(from)], [to, stationsFor(to)]].filter(([, s]) => s.length > 1);

    body = (
      <>
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ marginBottom: 6 }}>{title}</h2>
          <div className="grid g4 kpis">
            <div><span className="muted sm">Transport (both ways)</span><div className="stat">{inr(transport)}</div></div>
            <div><span className="muted sm">Stay, {totalNights} night{totalNights > 1 ? 's' : ''}</span><div className="stat">{inr(hotel)}</div></div>
            <div><span className="muted sm">Food, local travel, tickets</span><div className="stat">{inr(food + extras)}</div></div>
            <div><span className="muted sm">Total with 10% buffer</span><div className="stat big">{inr(total)}</div></div>
          </div>
          {tips.map((t) => <p key={t} className={`msg ${budget && total > budget && !(cheapest && cheapest.total <= budget) ? 'err' : 'ok'}`} style={{ marginTop: 14 }}>{t}</p>)}
          <h3 style={{ marginTop: 18 }}>Your trip on the map</h3>
          <RouteMap legs={mapOut} back={mapBack} label="Trip overview" />
          <p className="muted sm">Stay assumes ₹1,500 per room per night (two share a room) food at ₹600, local travel at ₹300 and attraction tickets at ₹200 per person per day, plus a 10% emergency buffer. Train, bus and ship fares are estimates. Flight fares marked Live come from a live price check.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><CopyButton text={summary} /><SaveTrip title={title} url={url} summary={summary} loggedIn /><button className="btn line noprint" data-print>Print</button></div>
        </div>

        {rows.length > 1 && (
          <section className="card" style={{ marginBottom: 24 }}>
            <h2>Budget optimizer: full trip cost by option</h2>
            <div className="tablewrap"><table><thead><tr><th>Outward route</th><th>Time</th><th>Transport</th><th>Trip total</th><th>Budget</th></tr></thead><tbody>
              {rows.map((r) => (
                <tr key={r.label} className={cheapest === r ? 'best' : ''}>
                  <td>{r.label}{cheapest === r && <span className="chip good">Lowest total</span>}</td><td>{fmtHours(r.route.hours)}</td><td>{inr(r.transport)}</td><td><strong>{inr(r.total)}</strong></td>
                  <td>{budget ? (r.total <= budget ? 'Fits' : `Over by ${inr(r.total - budget)}`) : 'Not set'}</td>
                </tr>))}
            </tbody></table></div>
          </section>
        )}

        {intel.blocked.size > 0 && <p className="muted sm">Connections found to be incorrect after review are left out of the results.</p>}
        <div className="noprint" style={{ marginBottom: 20 }}><Legend /></div>
        <h2>{stops.length ? 'Leg by leg to your destination' : `Getting to ${to}`}</h2>
        {stops.length ? chain.map((c, i) => c.r ? <RouteCard key={i} label={`Leg ${i + 1}: ${c.a} to ${c.b}`} r={c.r} n={n} conf={conf} /> : <p key={i} className="msg err">No route found from {c.a} to {c.b}.</p>)
          : out.length ? out.map((o, i) => <RouteCard key={o.label} label={o.label} r={o.route} n={n} conf={conf} note={i === 0 ? 'Your priority' : ''} />) : <p className="msg err">No connected route found within four legs. Try a nearby city.</p>}

        <h2 style={{ marginTop: 32 }}>Coming home from {to}</h2>
        <p className="msg ok">{saved > 0 ? `Return optimizer: the cheapest independent return saves about ${inr(saved * n)} compared with coming back the way you went.` : 'Return optimizer: the cheapest independent return costs about the same as coming back the way you went.'} The return is searched on its own and can use different cities and transport.</p>
        {back.map((o, i) => <RouteCard key={o.label} label={o.label} r={o.route} n={n} conf={conf} note={i === 0 ? 'Used in your total' : ''} />)}

        {stn.length > 0 && (
          <section style={{ marginTop: 32 }}>
            <h2>Nearby stations to check</h2>
            <p className="muted">If seats are full from the main station, look at these too. Rail travel can start or end at any of them.</p>
            <div className="grid g2">{stn.map(([c, s]) => <div className="feat" key={c}><h3>{c}</h3><p className="muted" style={{ margin: 0 }}>{s.join(' · ')}</p></div>)}</div>
          </section>
        )}

        {detours.length > 0 && (
          <section style={{ marginTop: 32 }}>
            <h2>Worth a stop along the way</h2>
            <div className="grid g3">{detours.map((d) => (
              <div className="feat" key={d.city}><h3>{d.city}</h3><p className="muted sm" style={{ margin: '0 0 8px' }}>About {d.km} km from your route. {CITIES[d.city][3]}.</p><Link href={q([...stops, d.city])}>Add as a stop</Link></div>))}</div>
          </section>
        )}

        <h2 style={{ marginTop: 32 }}>Stay plan and places to see</h2>
        <div className="tablewrap"><table><thead><tr><th>City</th><th>Nights</th><th>Places to see</th></tr></thead><tbody>
          {stay.map((c) => <tr key={c}><td>{c}</td><td>{nights[c]}</td><td>{CITIES[c][3]}</td></tr>)}
        </tbody></table></div>
        <script dangerouslySetInnerHTML={{ __html: "document.querySelectorAll('[data-print]').forEach(function(b){b.onclick=function(){window.print()}})" }} />
      </>
    );
  } else if (sp.from || sp.to) {
    body = (
      <div className="msg err" role="alert">
        {unknown.length ? `We do not cover ${unknown.join(', ')} yet. Pick a city from the list in the form.` : from && from === to ? 'Start and destination are the same city.' : dateErr || budgetErr || 'Enter both a start and a destination.'}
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
          <p className="lead">Train, bus and ship fares are estimates. Flight fares marked Live come from a live price check. Always confirm with the official operator before you travel.</p>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(280px,360px) minmax(0,1fr)', alignItems: 'start' }} data-plan>
            <div className="noprint"><Planner v={{ from: sp.from, to: sp.to, stops: sp.stops, date: sp.date, back: sp.back, n: sp.n, budget: sp.budget, pref }} /></div>
            <div style={{ minWidth: 0 }}>{body || <div className="card"><h2>Where to?</h2><p className="muted">Fill in the form and your routes will appear here. Try Bhubaneswar to Rameswaram, or Siliguri to Kanyakumari.</p></div>}</div>
          </div>
        </div>
      </section>
    </>
  );
}
