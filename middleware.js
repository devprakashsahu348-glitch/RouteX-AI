import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE = process.env.NODE_ENV === 'production' ? '__Host-rx_session' : 'rx_session';

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;

  // Requests that change data must come from this site.
  if (pathname.startsWith('/api/')) {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const origin = req.headers.get('origin');
      if (origin) {
        let same = false;
        try { same = new URL(origin).host === req.headers.get('host'); } catch {}
        if (!same) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }
    return NextResponse.next();
  }

  const t = req.cookies.get(COOKIE)?.value;
  try {
    if (!t || (process.env.AUTH_SECRET || '').length < 32) throw new Error('no session');
    await jwtVerify(t, new TextEncoder().encode(process.env.AUTH_SECRET), { issuer: 'routex', algorithms: ['HS256'] });
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
}
export const config = { matcher: ['/dashboard/:path*', '/plan/:path*', '/admin/:path*', '/api/:path*'] };
