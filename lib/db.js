import { neon } from '@neondatabase/serverless';

let sql;
let schema;

// DATABASE_URL is the Neon connection string (pooled). It works over HTTPS, so it runs well on Vercel.
export async function ready() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  if (!sql) sql = neon(process.env.DATABASE_URL);
  if (!schema) {
    schema = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL, utm JSONB, created_at TIMESTAMPTZ DEFAULT now())`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS pw_changed_at TIMESTAMPTZ`;
      await sql`CREATE TABLE IF NOT EXISTS reset_tokens (
        id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT UNIQUE NOT NULL, expires_at TIMESTAMPTZ NOT NULL, used_at TIMESTAMPTZ)`;
      await sql`CREATE TABLE IF NOT EXISTS attempts (
        id SERIAL PRIMARY KEY, key TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
      await sql`CREATE INDEX IF NOT EXISTS attempts_key_idx ON attempts(key, created_at)`;
      await sql`CREATE TABLE IF NOT EXISTS trips (
        id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL, url TEXT NOT NULL, summary TEXT, created_at TIMESTAMPTZ DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS route_reports (
        id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE SET NULL,
        from_city TEXT NOT NULL, to_city TEXT NOT NULL, mode TEXT NOT NULL, kind TEXT NOT NULL,
        description TEXT, page TEXT, status TEXT NOT NULL DEFAULT 'open', created_at TIMESTAMPTZ DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS verified_links (
        id SERIAL PRIMARY KEY, from_city TEXT NOT NULL, to_city TEXT NOT NULL, mode TEXT NOT NULL,
        note TEXT, verified_at TIMESTAMPTZ DEFAULT now(), UNIQUE (from_city, to_city, mode))`;
      await sql`CREATE TABLE IF NOT EXISTS blocked_links (
        id SERIAL PRIMARY KEY, from_city TEXT NOT NULL, to_city TEXT NOT NULL, mode TEXT NOT NULL,
        note TEXT, blocked_at TIMESTAMPTZ DEFAULT now(), UNIQUE (from_city, to_city, mode))`;
      await sql`CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY, name TEXT, email TEXT, subject TEXT, message TEXT,
        utm JSONB, created_at TIMESTAMPTZ DEFAULT now())`;
    })().catch((e) => { schema = null; throw e; });
  }
  await schema;
  return sql;
}

export async function tooMany(sql, key, max, minutes) {
  const r = await sql`SELECT count(*)::int AS n FROM attempts
    WHERE key = ${key} AND created_at > now() - (${minutes}::int * interval '1 minute')`;
  return r[0].n >= max;
}

export async function record(sql, key) {
  await sql`INSERT INTO attempts (key) VALUES (${key})`;
  if (Math.random() < 0.05) await sql`DELETE FROM attempts WHERE created_at < now() - interval '1 day'`;
}
