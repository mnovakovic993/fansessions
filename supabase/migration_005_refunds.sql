-- Track refunds that Made For You support has requested from Fanvue support.
alter table orders add column if not exists refund_requested_at timestamptz;
