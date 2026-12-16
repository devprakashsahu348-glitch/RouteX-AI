import { IATA } from './routes.js';

// Live flight prices. Switched on only when LIVE_API_KEY and LIVE_API_SECRET are set.
// Trains and buses have no open public feed, so they stay clearly marked as estimates.
let cached = null;
const host = () => (process.env.LIVE_API_HOST || 'https://test.api.amadeus.com').replace(/\/$/, '');
export const liveEnabled = () => !!(process.env.LIVE_API_KEY && process.env.LIVE_API_SECRET);

async function timed(url, init, ms = 4500) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctl.signal, cache: 'no-store' }); } finally { clearTimeout(t); }
}

async function token() {
  if (cached && cached.exp > Date.now() + 30000) return cached.value;
  const r = await timed(`${host()}/v1/security/oauth2/token`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: process.env.LIVE_API_KEY, client_secret: process.env.LIVE_API_SECRET }),
  });
  if (!r.ok) throw new Error('live auth failed');
  const j = await r.json();
  cached = { value: j.access_token, exp: Date.now() + (j.expires_in || 1500) * 1000 };
  return cached.value;
}

// Lowest per-person fare in rupees for a date, or null when there is no live price.
export async function flightFare(from, to, date, adults = 1) {
  try {
    if (!liveEnabled() || !IATA[from] || !IATA[to] || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return null;
    if (new Date(date) < new Date(new Date().toDateString())) return null;
    const q = new URLSearchParams({ originLocationCode: IATA[from], destinationLocationCode: IATA[to], departureDate: date, adults: String(adults), currencyCode: 'INR', nonStop: 'true', max: '5' });
    const r = await timed(`${host()}/v2/shopping/flight-offers?${q}`, { headers: { Authorization: `Bearer ${await token()}` } });
    if (!r.ok) return null;
    const offers = (await r.json()).data || [];
    const totals = offers.map((o) => parseFloat(o.price?.grandTotal)).filter((x) => x > 0);
    return totals.length ? Math.round(Math.min(...totals) / adults) : null;
  } catch { return null; }
}
