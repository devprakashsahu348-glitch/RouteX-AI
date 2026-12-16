import { CITIES, MODES } from '@/lib/routes';
import { PATHS } from './Icon';

const W = 600, PAD = 64;

// A clean route map drawn from each city's coordinates. No outside map service is used.
export default function RouteMap({ legs = [], back = [], label = 'Route map', maxH = 460 }) {
  const all = [...legs, ...back];
  if (!all.length) return null;
  const names = [...new Set(all.flatMap((l) => [l.from, l.to]))];
  const k = Math.cos((names.reduce((s, n) => s + CITIES[n][0], 0) / names.length) * Math.PI / 180);
  const xs = names.map((n) => CITIES[n][1] * k), ys = names.map((n) => -CITIES[n][0]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1.5), spanY = Math.max(maxY - minY, 1.5);
  const H = Math.round(Math.min(maxH, Math.max(240, ((W - 2 * PAD) * spanY) / spanX + 2 * PAD)));
  const s = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const pt = (n) => [W / 2 + (CITIES[n][1] * k - cx) * s, H / 2 + (-CITIES[n][0] - cy) * s];

  const curve = (l, dir) => {
    const [ax, ay] = pt(l.from), [bx, by] = pt(l.to);
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const qx = (ax + bx) / 2 + (-dy / len) * len * 0.2 * dir, qy = (ay + by) / 2 + (dx / len) * len * 0.2 * dir;
    return { d: `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`, mx: (ax + 2 * qx + bx) / 4, my: (ay + 2 * qy + by) / 4, len };
  };
  const segs = [...legs.map((l) => ({ l, dir: 1, back: false })), ...back.map((l) => ({ l, dir: 1, back: true }))].map((x) => ({ ...x, c: curve(x.l, x.dir) }));
  const start = legs[0]?.from, end = legs[legs.length - 1]?.to;
  const modes = [...new Set(all.map((l) => l.mode))];
  const pts = names.map((n) => ({ n, x: pt(n)[0], y: pt(n)[1] })).sort((a, b) => a.y - b.y);
  let prev = -99, prevLeft = false, prevY = -99;
  const labels = pts.map((q) => {
    let left = q.x > W * 0.55;
    if (Math.abs(q.y - prevY) < 26) left = !prevLeft;
    const ly = left === prevLeft && Math.abs(q.y - prevY) < 26 ? Math.max(q.y + 5, prev + 16) : q.y + 5;
    prev = ly; prevLeft = left; prevY = q.y;
    return { ...q, left, lx: left ? q.x - 15 : q.x + 15, ly };
  });
  const desc = `${label}: ${names.join(', ')}`;

  return (
    <figure className="mapbox">
      <svg className="map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc}>
        <defs><pattern id="mg" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" className="gridline" /></pattern></defs>
        <rect width={W} height={H} fill="url(#mg)" />
        {segs.map(({ l, back: b, c }, i) => <path key={i} d={c.d} className={`lg leg-${l.mode}${b ? ' back' : ''}`} pathLength={b ? undefined : 1} />)}
        {segs.filter(({ c }) => c.len > 70).map(({ l, c }, i) => (
          <g key={'i' + i} transform={`translate(${c.mx.toFixed(1)} ${c.my.toFixed(1)})`}>
            <title>{`${MODES[l.mode]}: ${l.from} to ${l.to}`}</title>
            <circle r="15" className={`ic leg-${l.mode}f`} />
            <g transform="translate(-9 -9) scale(.75)" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: PATHS[l.mode] }} />
          </g>
        ))}
        {labels.map(({ n, x, y, lx, ly, left }) => (
          <g key={n}>
            <circle cx={x} cy={y} r={n === start || n === end ? 9 : 6} className={n === start ? 'nd start' : n === end ? 'nd end' : 'nd'} />
            <text x={lx} y={ly} textAnchor={left ? 'end' : 'start'} className="mtxt">{n}</text>
          </g>
        ))}
      </svg>
      <figcaption className="maplegend">
        {modes.map((m) => <span key={m}><i className={`sw leg-${m}f`} /> {MODES[m]}</span>)}
        {back.length > 0 && <span><i className="sw dash" /> Dotted: return</span>}
      </figcaption>
    </figure>
  );
}
