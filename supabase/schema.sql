-- RouteX AI schema for Supabase. Optional: the app also creates these tables automatically.
-- Run in Supabase > SQL Editor. Row Level Security is ON with no public policies, so the
-- public anon API cannot read these tables. Only the server (direct database connection) can.

create table if not exists users (
  id serial primary key, name text not null, email text unique not null,
  password_hash text not null, utm jsonb, created_at timestamptz default now());
create table if not exists reset_tokens (
  id serial primary key, user_id int not null references users(id) on delete cascade,
  token_hash text unique not null, expires_at timestamptz not null, used_at timestamptz);
create table if not exists attempts (
  id serial primary key, key text not null, created_at timestamptz default now());
create index if not exists attempts_key_idx on attempts(key, created_at);
create table if not exists trips (
  id serial primary key, user_id int not null references users(id) on delete cascade,
  title text not null, url text not null, summary text, created_at timestamptz default now());
create table if not exists messages (
  id serial primary key, name text, email text, subject text, message text,
  utm jsonb, created_at timestamptz default now());

alter table users enable row level security;
alter table reset_tokens enable row level security;
alter table attempts enable row level security;
alter table trips enable row level security;
alter table messages enable row level security;
