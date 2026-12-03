-- Made For You database schema (fresh install).
-- Existing installs: run migration_004_made_for_you.sql instead.
-- Supabase → SQL Editor → New query → paste → Run.

create extension if not exists "pgcrypto";

create table if not exists creators (
  id uuid primary key default gen_random_uuid(),
  fanvue_user_uuid text unique not null,
  handle text,
  display_name text,
  timezone text not null default 'Europe/London',
  accepting boolean not null default false,
  delivery_days integer not null default 5 check (delivery_days between 1 and 14),
  guidelines text,
  access_token_enc text,
  refresh_token_enc text,
  token_expires_at timestamptz,
  experience_uuid text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id text primary key,
  type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists offers (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  kind text not null check (kind in ('video', 'voice', 'photo')),
  price_cents integer not null check (price_cents between 300 and 50000),
  active boolean not null default true,
  external_action_id text,
  created_at timestamptz not null default now(),
  unique (creator_id, kind)
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  fan_uuid text not null,
  offer_id uuid references offers(id) on delete set null,
  kind text not null check (kind in ('video', 'voice', 'photo')),
  price_cents integer not null,
  recipient_name text not null,
  occasion text,
  details text not null,
  status text not null default 'awaiting_payment' check (status in (
    'awaiting_payment', 'paid', 'delivered', 'declined', 'expired', 'refunded')),
  hold_expires_at timestamptz,
  purchase_ref text unique,
  paid_at timestamptz,
  due_at timestamptz,
  upload_id text,
  media_uuid text,
  delivery_state text,
  delivery_error text,
  message_uuid text,
  delivered_at timestamptz,
  delivered_manually boolean not null default false,
  decline_reason text,
  refund_requested_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists orders_creator_status on orders (creator_id, status, created_at desc);
create index if not exists orders_fan on orders (creator_id, fan_uuid, created_at desc);

create table if not exists order_reports (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete set null,
  reporter_role text not null check (reporter_role in ('fan', 'creator')),
  reporter_uuid text,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table offers enable row level security;
alter table orders enable row level security;
alter table order_reports enable row level security;
grant all on offers, orders, order_reports to service_role;

-- Server-only access with the service role key: RLS on, no public policies.
alter table creators enable row level security;
alter table webhook_events enable row level security;
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
