-- Run this in the Supabase SQL editor to set up the database

create table if not exists users (
  id text primary key,
  email text unique not null,
  name text,
  google_access_token text,
  google_refresh_token text,
  token_expires_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists slack_connections (
  id uuid default gen_random_uuid() primary key,
  user_id text unique not null references users(id) on delete cascade,
  webhook_url text not null,
  channel text default '',
  team_name text default '',
  created_at timestamptz default now()
);

create table if not exists briefs (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(id) on delete cascade,
  event_id text not null,
  company_name text not null,
  event_title text default '',
  event_time text default '',
  content text not null,
  created_at timestamptz default now(),
  unique(user_id, event_id)
);

create index if not exists idx_briefs_user on briefs(user_id, created_at desc);
create index if not exists idx_briefs_dedup on briefs(user_id, event_id);
