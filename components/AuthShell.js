import Image from 'next/image';
import Link from 'next/link';
import { PATHS } from './Icon';

const ROUTE = 'M60 430 C 140 300, 200 400, 280 280 S 420 220, 540 90';
const RIDERS = [['train', '0s'], ['bus', '-3s'], ['flight', '-6s'], ['ship', '-9s']];
const STOPS = [[60, 430], [170, 351], [280, 280], [395, 189], [540, 90]];

export default function AuthShell({ children }) {
  return (
    <div className="authx">
      <aside className="authx-art" aria-label="RouteX AI">
        <Link href="/" className="authx-brand"><Image src="/logo-mark.webp" alt="RouteX AI logo" width={44} height={44} /><span>Route<b>X</b> AI</span></Link>
        <svg viewBox="0 0 600 520" role="img" aria-label="A curved orange route linking cities, with a train, bus, plane and ship travelling along it">
          <path id="rx-route" d={ROUTE} className="rx-line" pathLength="1" />
          <path d={ROUTE} className="rx-ghost" />
          {STOPS.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="14" className="rx-pulse" style={{ animationDelay: `${i * 0.5}s` }} /><circle cx={x} cy={y} r="6" fill="#fff" /></g>)}
          {RIDERS.map(([n, begin]) => (
            <g key={n}>
              <animateMotion dur="12s" begin={begin} repeatCount="indefinite"><mpath href="#rx-route" /></animateMotion>
              <circle r="17" fill="#071B49" stroke="#FF8C24" strokeWidth="2.5" />
              <g transform="translate(-10 -10) scale(.83)" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: PATHS[n] }} />
            </g>
          ))}
        </svg>
        <div>
          <p className="authx-tag">Every Destination Has a Way.</p>
          <p className="authx-sub">Discover smarter routes, explore more destinations and travel without limits.</p>
        </div>
      </aside>
      <div className="authx-pane">{children}</div>
    </div>
  );
}
