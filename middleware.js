import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req) {
  const t = req.cookies.get('rx_session')?.value;
  try {
    if (!t || !process.env.AUTH_SECRET) throw new Error('no session');
    await jwtVerify(t, new TextEncoder().encode(process.env.AUTH_SECRET));
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
}
export const config = { matcher: ['/dashboard/:path*', '/plan/:path*', '/admin/:path*'] };
