import { NextResponse } from 'next/server';
export const fail = (error, status = 400) => NextResponse.json({ error }, { status });
export const ok = (message, extra = {}) => NextResponse.json({ message, ...extra });
export const clean = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const cleanUtm = (u) => { const o = {}; if (u && typeof u === 'object') for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) if (typeof u[k] === 'string') o[k] = u[k].slice(0, 100); return o; };
