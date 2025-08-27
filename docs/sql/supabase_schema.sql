-- Enable extensions
create extension if not exists pgcrypto;
create extension if not exists pg_cron;

-- Enum for file status
do $$
begin
  if not exists (select 1 from pg_type where typname = 'file_status') then
    create type file_status as enum ('pending','processed','deadletter');
  end if;
end $$;

-- Files pulled from FTP
create table if not exists files (
  id bigserial primary key,
  filename text unique,
  ilc text,
  source text default 'Idealista',
  received_at timestamptz default now(),
  processed_at timestamptz,
  status file_status default 'pending',
  error jsonb
);

-- Unique leads for idempotency
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  hash text unique,                  -- sha256(email|leadDate|ilc)
  email text,
  lead_date date,
  ilc text,
  route text,                        -- 'BCN' | 'MAD'
  source text default 'Idealista',
  contact_id text,
  deal_id text,
  created_at timestamptz default now(),
  processed_at timestamptz,
  meta jsonb
);
create index if not exists leads_email_date_idx on leads (email, lead_date);

-- Per-run rollups
create table if not exists runs (
  id bigserial primary key,
  started_at timestamptz default now(),
  finished_at timestamptz,
  new_files int default 0,
  processed_files int default 0,
  leads_claimed int default 0,
  leads_skipped int default 0,
  leads_failed int default 0
);

-- Run events (debug)
create table if not exists run_events (
  id bigserial primary key,
  run_id bigint references runs(id) on delete cascade,
  ts timestamptz default now(),
  level text check (level in ('info','warn','error')) default 'info',
  message text,
  payload jsonb
);

-- Housekeeping: purge old file rows (uses env-like literal days)
select cron.schedule('purge_old_files', '0 3 * * *', $sql$
  delete from files where received_at < now() - interval '90 days';
$sql$);
