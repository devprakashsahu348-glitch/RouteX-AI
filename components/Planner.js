import { CITIES } from '@/lib/routes';

export default function Planner({ v = {}, locked = false }) {
  return (
    <form action="/plan" method="get" className="card" aria-label="Journey planner">
      {locked && <p className="msg ok" style={{ marginBottom: 14 }}>Log in or sign up free to plan your journey.</p>}
      <datalist id="cities">{Object.keys(CITIES).map((c) => <option key={c} value={c} />)}</datalist>
      <div className="row2">
        <div className="f"><label htmlFor="from">From</label><input id="from" name="from" list="cities" required defaultValue={v.from} placeholder="Bhubaneswar" autoComplete="off" /></div>
        <div className="f"><label htmlFor="to">To</label><input id="to" name="to" list="cities" required defaultValue={v.to} placeholder="Rameswaram" autoComplete="off" /></div>
      </div>
      <div className="f"><label htmlFor="stops">Extra stops (optional, comma separated)</label><input id="stops" name="stops" list="cities" defaultValue={v.stops} placeholder="Madurai, Kanyakumari" /></div>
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
