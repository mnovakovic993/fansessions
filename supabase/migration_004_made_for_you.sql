-- Made For You: personal videos, voice messages and photos ordered by fans.
-- Replaces the video-call tables (only test data lived there).
-- Run once in Supabase → SQL Editor.

drop table if exists call_reports;
drop table if exists bookings;
drop table if exists availability_rules;
drop table if exists blocked_dates;
drop table if exists packages;

alter table creators drop column if exists buffer_min;
alter table creators add column if not exists delivery_days integer not null default 5 check (delivery_days between 1 and 14);
alter table creators add column if not exists guidelines text;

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
