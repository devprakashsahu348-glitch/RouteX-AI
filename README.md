# RouteX AI: Every Destination Has a Way.

Next.js 14 (server-rendered) + Supabase Postgres + Vercel. Owner: Dev Prakash Sahu, devprakashsahu348@gmail.com

## Launch in 6 steps (all free)
1. **Supabase**: create a free project at supabase.com. Go to Project Settings > Database > Connection string, choose **Transaction pooler** (port 6543) and copy it with your database password filled in. Tables are created automatically on first use, or paste `supabase/schema.sql` into the SQL Editor to create them yourself. Row Level Security is switched on, so the public API cannot read your users table.
2. **GitHub**: create a repo and upload this folder's contents (not node_modules).
3. **Vercel**: import the repo and add the environment variables from `.env.example`:
   - `DATABASE_URL` (the Supabase pooler string), `AUTH_SECRET` (random 64 hex characters), `NEXT_PUBLIC_SITE_URL` (your live URL)
   - `SMTP_USER` / `SMTP_PASS`: Gmail address + a Google **App Password** (Google Account > Security > 2-Step Verification > App passwords). Without this, reset emails will not send.
   - Optional: `NEXT_PUBLIC_GA_ID` (Google Analytics), `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits with country code, for example 919XXXXXXXXX)
4. Deploy. The HTTPS padlock is automatic on Vercel. Redeploy after changing `NEXT_PUBLIC_SITE_URL`.
5. **Google Search Console**: add your site and submit `/sitemap.xml`.
6. Test: sign up, log in, forgot password, contact form, plan a trip, save a trip.

A custom domain is added in Vercel > Settings > Domains (domains cost money). The free `*.vercel.app` address works at no cost.

## What is inside
Auth (bcrypt, signed httpOnly session cookie, rate limits, single-use 30-minute reset tokens), route engine (`lib/routes.js`), SEO (sitemap, robots, llms.txt, canonical, JSON-LD, breadcrumbs, FAQ schema), dark mode, search, cookie banner, UTM capture, print styles and a custom 404 page.

## Supabase notes
- Use the **pooler** string, not the direct `db.<ref>.supabase.co` one: the direct host is IPv6-only and fails on Vercel.
- Accounts use this app's own login (bcrypt + signed cookie) stored in your Supabase Postgres, not Supabase Auth. This keeps reset links, rate limits and emails fully under your control.
- PostGIS and pgRouting are not needed yet because routes come from `lib/routes.js`. When you load real station and schedule data, enable them in Database > Extensions.
- Supabase Storage (free) is available for images later.

## Honest limits
- Fares and durations are **distance-based estimates**. Live train, bus and flight availability needs licensed data (for example an IRCTC authorised provider agreement or airline and bus APIs). Replace the generator in `lib/routes.js`.
- 32 cities are covered. Add more in the `CITIES` list.
- There is no payment page: tickets are booked on official sites, so nothing is charged here.
- Domain email, Search Console, the analytics ID and database backups are set up in those dashboards, not in code.
