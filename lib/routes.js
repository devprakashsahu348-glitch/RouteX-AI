// RouteX AI route engine. Every fare and duration here is an ESTIMATE derived from distance.
// It never claims live seat availability. Replace estimate() with licensed data feeds to go live.

export const CITIES = {
  Delhi: [28.61, 77.21, 1, 'India Gate, Red Fort'],
  Mumbai: [19.08, 72.88, 1, 'Gateway of India, Marine Drive'],
  Kolkata: [22.57, 88.36, 1, 'Victoria Memorial, Howrah Bridge'],
  Chennai: [13.08, 80.27, 1, 'Marina Beach, Kapaleeshwarar Temple'],
  Bengaluru: [12.97, 77.59, 1, 'Lalbagh, Bangalore Palace'],
  Hyderabad: [17.39, 78.49, 1, 'Charminar, Golconda Fort'],
  Bhubaneswar: [20.3, 85.82, 1, 'Lingaraj Temple, Udayagiri Caves'],
  Puri: [19.81, 85.83, 0, 'Jagannath Temple, Puri Beach'],
  Visakhapatnam: [17.69, 83.22, 1, 'RK Beach, Kailasagiri'],
  Vijayawada: [16.51, 80.65, 1, 'Kanaka Durga Temple, Prakasam Barrage'],
  Madurai: [9.93, 78.12, 1, 'Meenakshi Amman Temple, Thirumalai Nayakkar Palace'],
  Rameswaram: [9.29, 79.31, 0, 'Ramanathaswamy Temple, Dhanushkodi, Pamban Bridge'],
  Kanyakumari: [8.09, 77.54, 0, 'Vivekananda Rock Memorial, Thiruvalluvar Statue'],
  Thanjavur: [10.79, 79.14, 0, 'Brihadeeswarar Temple'],
  Tiruchirappalli: [10.79, 78.69, 1, 'Rockfort Temple, Srirangam'],
  Kochi: [9.93, 76.27, 1, 'Fort Kochi, Chinese Fishing Nets'],
  Thiruvananthapuram: [8.52, 76.94, 1, 'Padmanabhaswamy Temple, Kovalam'],
  Coimbatore: [11.02, 76.96, 1, 'Marudamalai Temple, Isha Yoga Center'],
  Pune: [18.52, 73.86, 1, 'Shaniwar Wada, Sinhagad Fort'],
  Ahmedabad: [23.02, 72.57, 1, 'Sabarmati Ashram, Adalaj Stepwell'],
  Jaipur: [26.91, 75.79, 1, 'Amber Fort, Hawa Mahal'],
  Lucknow: [26.85, 80.95, 1, 'Bara Imambara, Rumi Darwaza'],
  Varanasi: [25.32, 83.01, 1, 'Ganga Ghats, Kashi Vishwanath Temple'],
  Patna: [25.59, 85.14, 1, 'Golghar, Patna Museum'],
  Guwahati: [26.14, 91.74, 1, 'Kamakhya Temple, Brahmaputra riverfront'],
  Siliguri: [26.72, 88.43, 1, 'Mahananda Wildlife Sanctuary, gateway to Darjeeling'],
  Ranchi: [23.34, 85.31, 1, 'Hundru Falls, Rock Garden'],
  Nagpur: [21.15, 79.09, 1, 'Deekshabhoomi, Futala Lake'],
  Goa: [15.5, 73.83, 1, 'Baga Beach, Basilica of Bom Jesus'],
  'Port Blair': [11.62, 92.73, 1, 'Cellular Jail, Radhanagar Beach'],
  Raipur: [21.25, 81.63, 1, 'Mahant Ghasidas Museum'],
  Bhopal: [23.26, 77.41, 1, 'Upper Lake, Sanchi Stupa'],
};

export const MODES = { train: 'Train', bus: 'Bus', flight: 'Flight', ship: 'Ship' };
const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

export function crow(a, b) {
  const [la1, lo1] = CITIES[a], [la2, lo2] = CITIES[b];
  const h = Math.sin(rad(la2 - la1) / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(rad(lo2 - lo1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const round10 = (n) => Math.round(n / 10) * 10;
const SHIPS = [['Chennai', 'Port Blair', 60, 3900], ['Kolkata', 'Port Blair', 56, 3700], ['Visakhapatnam', 'Port Blair', 56, 3700]];

// Only link cities that real services plausibly connect. No made-up long direct trains.
const HUBS = ['Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Bengaluru', 'Hyderabad'];
const LONG_TRAINS = [['Bhubaneswar', 'Rameswaram'], ['Bhubaneswar', 'Chennai'], ['Bhubaneswar', 'Delhi'], ['Bhubaneswar', 'Mumbai'], ['Bhubaneswar', 'Bengaluru'], ['Kolkata', 'Guwahati'], ['Delhi', 'Guwahati'], ['Delhi', 'Varanasi'], ['Delhi', 'Patna'], ['Chennai', 'Kanyakumari'], ['Mumbai', 'Goa']];
// Smaller airports only connect to the cities that have real direct flights.
const FLIGHT_ONLY = { Madurai: ['Chennai', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Delhi'], Tiruchirappalli: ['Bengaluru', 'Hyderabad'], Vijayawada: ['Bengaluru', 'Delhi'], Siliguri: ['Kolkata', 'Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai'], 'Port Blair': ['Kolkata', 'Chennai'], Raipur: ['Delhi', 'Mumbai', 'Kolkata', 'Bengaluru', 'Hyderabad'], Bhopal: ['Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad'], Ranchi: ['Delhi', 'Mumbai', 'Kolkata', 'Bengaluru', 'Hyderabad'] };
const flightOk = (a, b) => {
  if (FLIGHT_ONLY[a]) return FLIGHT_ONLY[a].includes(b);
  if (FLIGHT_ONLY[b]) return FLIGHT_ONLY[b].includes(a);
  return HUBS.includes(a) || HUBS.includes(b);
};
const longTrain = (a, b) => (HUBS.includes(a) && HUBS.includes(b)) || LONG_TRAINS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

const EDGES = (() => {
  const names = Object.keys(CITIES), out = {};
  names.forEach((n) => (out[n] = []));
  for (const a of names) for (const b of names) {
    if (a === b) continue;
    const air = crow(a, b), road = air * 1.25;
    if (a !== 'Port Blair' && b !== 'Port Blair') {
      if (road <= 750 || longTrain(a, b)) out[a].push({ to: b, mode: 'train', hours: road / 55 + 0.5, fare: round10(150 + 0.9 * road), km: Math.round(road) });
      if (road <= 700) out[a].push({ to: b, mode: 'bus', hours: road / 45 + 0.5, fare: round10(100 + 1.4 * road), km: Math.round(road) });
    }
    if (CITIES[a][2] && CITIES[b][2] && air >= 350 && flightOk(a, b)) out[a].push({ to: b, mode: 'flight', hours: air / 700 + 2.5, fare: round10(2200 + 2.6 * air), km: Math.round(air) });
  }
  for (const [a, b, hours, fare] of SHIPS) {
    out[a].push({ to: b, mode: 'ship', hours, fare, km: Math.round(crow(a, b)) });
    out[b].push({ to: a, mode: 'ship', hours, fare, km: Math.round(crow(a, b)) });
  }
  return out;
})();

const LAYOVER = 3;
const COMFORT = { train: 1, flight: 0.8, bus: 1.6, ship: 1.2 };

// intel (optional) comes from reviewed data: blocked = connections confirmed incorrect (never used),
// reports = number of people with an unresolved report per connection, verified = admin-verified connections.
export function findRoutes(from, to, maxLegs = 4, intel = {}) {
  const blocked = intel.blocked || new Set(), reports = intel.reports || {}, verified = intel.verified || new Set();
  const found = [];
  const walk = (city, legs, seen) => {
    if (city === to) {
      const hours = legs.reduce((s, l) => s + l.hours, 0) + LAYOVER * (legs.length - 1);
      const fare = legs.reduce((s, l) => s + l.fare, 0);
      const comfort = legs.reduce((s, l) => s + l.hours * COMFORT[l.mode], 0) + 2 * (legs.length - 1);
      const ks = legs.map((l) => linkKey(l.from, l.to, l.mode));
      const flagged = ks.some((k) => (reports[k] || 0) >= 2) ? 1 : 0;
      const factor = Math.max(0.8, 1 + 0.15 * ks.filter((k) => (reports[k] || 0) >= 1).length - 0.05 * ks.filter((k) => verified.has(k)).length);
      found.push({ legs, hours, fare, comfort, transfers: legs.length - 1, flagged, factor, key: legs.map((l) => l.from + l.mode).join('>') });
      return;
    }
    if (legs.length >= maxLegs) return;
    const here = crow(city, to);
    for (const e of EDGES[city]) {
      if (seen.has(e.to) || (e.to !== to && crow(e.to, to) >= here * 0.98) || blocked.has(linkKey(city, e.to, e.mode))) continue;
      seen.add(e.to);
      walk(e.to, [...legs, { ...e, from: city }], seen);
      seen.delete(e.to);
    }
  };
  walk(from, [], new Set([from]));
  return found;
}

const by = { cheapest: (r) => r.fare, fastest: (r) => r.hours, comfortable: (r) => r.comfort, fewest: (r) => r.transfers * 1000 + r.hours, alt: (r) => (r.transfers === 0 ? 1e9 : 0) + r.fare };
const LABELS = { alt: 'Smart alternative (with a connection)', cheapest: 'Cheapest route', fastest: 'Fastest route', comfortable: 'Most comfortable route', fewest: 'Fewest transfers' };

// Routes using a connection with two or more unresolved reports come last. Reported connections are
// scored worse and verified ones slightly better, so reviewed data shifts the ranking.
const cmp = (p) => (a, b) => (a.flagged || 0) - (b.flagged || 0) || by[p](a) * (a.factor || 1) - by[p](b) * (b.factor || 1);

export function pick(routes, pref) {
  return [...routes].sort(cmp(pref))[0] || null;
}

export function suggest(routes, pref = 'cheapest') {
  const order = [pref, ...['cheapest', 'fastest', 'alt', 'comfortable', 'fewest'].filter((p) => p !== pref)];
  const seen = new Set(), out = [];
  for (const p of order) {
    const r = [...routes].sort(cmp(p)).find((x) => !seen.has(x.key) && (p !== 'alt' || x.transfers > 0));
    if (r) { seen.add(r.key); out.push({ label: LABELS[p], route: r }); }
    if (out.length === 4) break;
  }
  return out;
}

export const fmtHours = (h) => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60)).padStart(2, '0')}m`;
export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

export function matchCity(v) {
  if (!v) return null;
  const s = String(v).trim().toLowerCase();
  return Object.keys(CITIES).find((c) => c.toLowerCase() === s) || null;
}

// ---- Nearby stations (approximate public information; confirm on the day) ----
const STATIONS = {
  Delhi: ['New Delhi', 'Old Delhi', 'Hazrat Nizamuddin', 'Anand Vihar Terminal'],
  Mumbai: ['Chhatrapati Shivaji Maharaj Terminus', 'Mumbai Central', 'Dadar', 'Lokmanya Tilak Terminus', 'Bandra Terminus'],
  Kolkata: ['Howrah Junction', 'Sealdah', 'Santragachi Junction', 'Shalimar'],
  Chennai: ['Chennai Central', 'Chennai Egmore', 'Tambaram'],
  Bengaluru: ['KSR Bengaluru City', 'Yesvantpur Junction', 'Bengaluru Cantonment', 'SMVT Bengaluru'],
  Hyderabad: ['Secunderabad Junction', 'Hyderabad Deccan (Nampally)', 'Kacheguda'],
  Bhubaneswar: ['Bhubaneswar', 'Khurda Road Junction', 'Cuttack', 'Puri'],
  Puri: ['Puri', 'Khurda Road Junction', 'Bhubaneswar'],
  Visakhapatnam: ['Visakhapatnam Junction', 'Duvvada'],
  Rameswaram: ['Rameswaram', 'Mandapam'],
  Siliguri: ['New Jalpaiguri', 'Siliguri Junction'],
  Guwahati: ['Guwahati', 'Kamakhya Junction'],
  Lucknow: ['Lucknow Charbagh', 'Gomti Nagar'],
  Varanasi: ['Varanasi Junction', 'Banaras'],
  Patna: ['Patna Junction', 'Rajendra Nagar Terminal', 'Danapur'],
  Pune: ['Pune Junction', 'Shivajinagar'],
  Thiruvananthapuram: ['Thiruvananthapuram Central', 'Kochuveli'],
  Kochi: ['Ernakulam Junction', 'Ernakulam Town'],
  Coimbatore: ['Coimbatore Junction', 'Coimbatore North'],
  Ahmedabad: ['Ahmedabad Junction', 'Sabarmati'],
  Jaipur: ['Jaipur Junction', 'Gandhinagar Jaipur'],
  Ranchi: ['Ranchi Junction', 'Hatia'],
  Nagpur: ['Nagpur Junction', 'Ajni'],
  Goa: ['Madgaon', 'Vasco da Gama', 'Thivim'],
  Bhopal: ['Bhopal Junction', 'Rani Kamlapati'],
  Kanyakumari: ['Kanyakumari', 'Nagercoil Junction'],
};
export const stationsFor = (city) => STATIONS[city] || [];

export const IATA = { Delhi: 'DEL', Mumbai: 'BOM', Kolkata: 'CCU', Chennai: 'MAA', Bengaluru: 'BLR', Hyderabad: 'HYD', Bhubaneswar: 'BBI', Visakhapatnam: 'VTZ', Vijayawada: 'VGA', Madurai: 'IXM', Tiruchirappalli: 'TRZ', Kochi: 'COK', Thiruvananthapuram: 'TRV', Coimbatore: 'CJB', Pune: 'PNQ', Ahmedabad: 'AMD', Jaipur: 'JAI', Lucknow: 'LKO', Varanasi: 'VNS', Patna: 'PAT', Guwahati: 'GAU', Siliguri: 'IXB', Ranchi: 'IXR', Nagpur: 'NAG', Goa: 'GOI', 'Port Blair': 'IXZ', Raipur: 'RPR', Bhopal: 'BHO' };

// Cities that sit close to the line of a journey: ideas for a detour or an extra stop.
function segKm(c, a, b) {
  const kx = Math.cos(rad(CITIES[c][0])) * 111.32, ky = 110.57;
  const p = (n) => [CITIES[n][1] * kx, CITIES[n][0] * ky];
  const [px, py] = p(c), [ax, ay] = p(a), [bx, by] = p(b);
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
export function alongRoute(legs, skip = [], maxKm = 100) {
  if (!legs.length) return [];
  const seq = [legs[0].from, ...legs.map((l) => l.to)];
  const out = [];
  for (const c of Object.keys(CITIES)) {
    if (skip.includes(c) || seq.includes(c)) continue;
    let best = Infinity;
    for (let i = 0; i < seq.length - 1; i++) best = Math.min(best, segKm(c, seq[i], seq[i + 1]));
    if (best <= maxKm) out.push({ city: c, km: Math.round(best) });
  }
  return out.sort((a, b) => a.km - b.km).slice(0, 5);
}

// One key for a connection, whichever direction it is travelled.
export const linkKey = (a, b, mode) => [a, b].sort().join('|') + '|' + mode;
