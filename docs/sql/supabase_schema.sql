-- Enable extensions. pg_cron is optional (Dashboard → Database → Extensions).
create extension if not exists pgcrypto;
do $$
begin
  create extension if not exists pg_cron;
exception when others then
  raise notice 'pg_cron extension skipped: %', sqlerrm;
end $$;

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

-- One row per runOnce execution that talks to HubSpot.
create table if not exists hubspot_batches (
  id bigserial primary key,
  run_id bigint references runs(id) on delete set null,
  started_at timestamptz default now(),
  finished_at timestamptz,
  status text check (status in ('running','success','partial','failed')) default 'running',
  successful boolean generated always as (status = 'success') stored,
  files_seen int default 0,
  leads_attempted int default 0,
  deals_created int default 0,
  deals_failed int default 0,
  deals_skipped int default 0,
  error text,
  summary jsonb
);
create index if not exists hubspot_batches_started_at_idx on hubspot_batches (started_at desc);
create index if not exists hubspot_batches_status_idx on hubspot_batches (status);

-- One row per lead considered for a HubSpot deal.
-- status: success (deal created), failed (HubSpot or processing error), skipped (no new deal).
create table if not exists hubspot_deals (
  id bigserial primary key,
  batch_id bigint references hubspot_batches(id) on delete cascade,
  run_id bigint references runs(id) on delete set null,
  email text,
  lead_hash text,
  filename text,
  city text,
  contact_id text,
  deal_id text,
  deal_name text,
  pipeline_id text,
  stage_id text,
  property_reference text,
  status text check (status in ('success','failed','skipped')) not null,
  successful boolean generated always as (status = 'success') stored,
  reason text,
  details jsonb,
  error jsonb,
  created_at timestamptz default now()
);
create index if not exists hubspot_deals_batch_id_idx on hubspot_deals (batch_id);
create index if not exists hubspot_deals_status_idx on hubspot_deals (status);
create index if not exists hubspot_deals_email_idx on hubspot_deals (email);
create index if not exists hubspot_deals_created_at_idx on hubspot_deals (created_at desc);

grant select, insert, update, delete on hubspot_batches, hubspot_deals to service_role;
grant usage, select on sequence hubspot_batches_id_seq, hubspot_deals_id_seq to service_role;

-- Secret key bypasses RLS. The publishable key cannot read these tables.
alter table files enable row level security;
alter table leads enable row level security;
alter table runs enable row level security;
alter table run_events enable row level security;
alter table hubspot_batches enable row level security;
alter table hubspot_deals enable row level security;

-- Optional nightly purge. Ignored when pg_cron is not enabled.
do $$
begin
  perform cron.schedule('purge_old_files', '0 3 * * *', $sql$
    delete from files where received_at < now() - interval '90 days';
  $sql$);
exception when others then
  raise notice 'pg_cron schedule skipped: %', sqlerrm;
end $$;

notify pgrst, 'reload schema';
