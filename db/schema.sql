
create table if not exists users (
  id serial primary key, name text not null, email text unique not null,
  password_hash text not null, utm jsonb, created_at timestamptz default now());
alter table users add column if not exists phone text;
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


create table if not exists route_reports (
  id serial primary key, user_id int references users(id) on delete set null,
  from_city text not null, to_city text not null, mode text not null, kind text not null,
  description text, page text, status text not null default 'open', created_at timestamptz default now());
create table if not exists verified_links (
  id serial primary key, from_city text not null, to_city text not null, mode text not null,
  note text, verified_at timestamptz default now(), unique (from_city, to_city, mode));

alter table users add column if not exists pw_changed_at timestamptz;

create table if not exists blocked_links (
  id serial primary key, from_city text not null, to_city text not null, mode text not null,
  note text, blocked_at timestamptz default now(), unique (from_city, to_city, mode));
