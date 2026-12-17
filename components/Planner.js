import CityPicker from './CityPicker';
import { CITIES, IATA, stationsFor } from '@/lib/routes';

// Built only from data we already hold: cities, the station lists and airport codes.
const NAMES = new Set(Object.keys(CITIES).map((c) => c.toLowerCase()));
const OPTIONS = (() => {
  const out = [];
  for (const c of Object.keys(CITIES)) out.push({ type: 'city', city: c, label: c, sub: 'City' });
  for (const c of Object.keys(CITIES)) for (const st of stationsFor(c)) if (!NAMES.has(st.toLowerCase())) out.push({ type: 'station', city: c, label: st, sub: `Railway station · ${c}` });
  for (const c of Object.keys(CITIES)) if (IATA[c]) out.push({ type: 'airport', city: c, label: `${c} Airport`, sub: `Airport · ${IATA[c]}`, code: IATA[c] });
  return out;
})();
const POPULAR = ['Bhubaneswar', 'Delhi', 'Kolkata', 'Mumbai', 'Chennai', 'Bengaluru'];

export default function Planner({ v = {}, locked = false }) {
  return (
    <form action="/plan" method="get" className="card" aria-label="Journey planner">
      {locked && <p className="msg ok" style={{ marginBottom: 14 }}>Log in or sign up free to plan your journey.</p>}
      <div className="row2">
        <div className="f"><label htmlFor="from">From</label><CityPicker id="from" name="from" label="start city" options={OPTIONS} popular={POPULAR} value={v.from || ''} placeholder="Start city" required /></div>
        <div className="f"><label htmlFor="to">To</label><CityPicker id="to" name="to" label="destination" options={OPTIONS} popular={POPULAR} value={v.to || ''} placeholder="Destination" required /></div>
      </div>
      <div className="f"><label htmlFor="stops">Extra stops (optional, up to 4)</label><CityPicker id="stops" name="stops" label="extra stop" options={OPTIONS} popular={POPULAR} value={v.stops || ''} multi /></div>
      <div className="row2">
        <div className="f"><label htmlFor="date">Leave on</label><input id="date" name="date" type="date" defaultValue={v.date} /></div>
        <div className="f"><label htmlFor="back">Return on</label><input id="back" name="back" type="date" defaultValue={v.back} /></div>
      </div>
      <div className="row2">
        <div className="f"><label htmlFor="n">Travellers</label><input id="n" name="n" type="number" min="1" max="9" defaultValue={v.n || 2} /></div>
        <div className="f"><label htmlFor="budget">Budget in ₹ (total)</label><input id="budget" name="budget" type="number" min="0" step="500" defaultValue={v.budget} placeholder="10000" /></div>
      </div>
      <div className="f"><label htmlFor="pref">I care most about</label>
        <select id="pref" name="pref" defaultValue={v.pref || 'cheapest'}>
          <option value="cheapest">Lowest cost</option><option value="fastest">Shortest time</option><option value="comfortable">Comfort</option><option value="fewest">Fewest transfers</option>
        </select>
      </div>
      <button className="btn" type="submit" style={{ width: '100%' }}>{locked ? 'Log in to plan' : 'Plan my journey'}</button>
    </form>
  );
}
