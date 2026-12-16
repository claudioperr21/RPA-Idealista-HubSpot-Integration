-- Audit tables for HubSpot deal creation.
-- Run this once in the Supabase SQL editor for project yckxylhahftcyuflyvwn.
-- The base tables (files, leads, runs, run_events) are already present.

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

alter table files enable row level security;
alter table leads enable row level security;
alter table runs enable row level security;
alter table run_events enable row level security;
alter table hubspot_batches enable row level security;
alter table hubspot_deals enable row level security;

notify pgrst, 'reload schema';
