-- Paddle billing mirror for DefyShare.
-- Run once in Supabase → SQL Editor. Safe to run again.
-- Only the server (service role key, used by api/paddle-webhook and api/plan) reads or
-- writes these tables; browsers have no access.

create table if not exists public.customers (
  customer_id     text primary key,                 -- Paddle ctm_...
  email           text not null,
  user_id         uuid,                             -- Supabase auth user, when known
  last_event_at   timestamptz not null default 'epoch',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists customers_email_idx on public.customers (lower(email));
create index if not exists customers_user_idx on public.customers (user_id);

create table if not exists public.subscriptions (
  subscription_id         text primary key,         -- Paddle sub_...
  customer_id             text not null references public.customers (customer_id),
  user_id                 uuid,                     -- from checkout custom_data.user_id
  status                  text not null,            -- active | trialing | past_due | paused | canceled
  price_id                text not null,
  product_id              text not null,
  scheduled_change_action text,                     -- cancel | pause | resume
  scheduled_change_at     timestamptz,
  current_period_ends_at  timestamptz,
  last_event_at           timestamptz not null default 'epoch',
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create index if not exists subscriptions_customer_idx on public.subscriptions (customer_id);
create index if not exists subscriptions_user_idx on public.subscriptions (user_id);

alter table public.customers enable row level security;
alter table public.subscriptions enable row level security;
revoke all on public.customers, public.subscriptions from anon, authenticated;

-- Upserts keyed on the Paddle id. Deliveries can repeat or arrive out of order, so an
-- event older than the one already stored is ignored.
create or replace function public.paddle_upsert_customer(
  p_customer_id text, p_email text, p_user_id uuid, p_occurred_at timestamptz
) returns void language sql security definer set search_path = public as $$
  insert into customers (customer_id, email, user_id, last_event_at)
  values (p_customer_id, lower(p_email), p_user_id, p_occurred_at)
  on conflict (customer_id) do update set
    email         = excluded.email,
    user_id       = coalesce(excluded.user_id, customers.user_id),
    last_event_at = excluded.last_event_at,
    updated_at    = now()
  where customers.last_event_at <= excluded.last_event_at;
$$;

create or replace function public.paddle_upsert_subscription(
  p_subscription_id text, p_customer_id text, p_user_id uuid, p_status text,
  p_price_id text, p_product_id text, p_scheduled_action text, p_scheduled_at timestamptz,
  p_period_ends_at timestamptz, p_occurred_at timestamptz
) returns void language sql security definer set search_path = public as $$
  insert into subscriptions (subscription_id, customer_id, user_id, status, price_id, product_id,
    scheduled_change_action, scheduled_change_at, current_period_ends_at, last_event_at)
  values (p_subscription_id, p_customer_id, p_user_id, p_status, p_price_id, p_product_id,
    p_scheduled_action, p_scheduled_at, p_period_ends_at, p_occurred_at)
  on conflict (subscription_id) do update set
    customer_id             = excluded.customer_id,
    user_id                 = coalesce(excluded.user_id, subscriptions.user_id),
    status                  = excluded.status,
    price_id                = excluded.price_id,
    product_id              = excluded.product_id,
    scheduled_change_action = excluded.scheduled_change_action,
    scheduled_change_at     = excluded.scheduled_change_at,
    current_period_ends_at  = excluded.current_period_ends_at,
    last_event_at           = excluded.last_event_at,
    updated_at              = now()
  where subscriptions.last_event_at <= excluded.last_event_at;
$$;

revoke execute on function public.paddle_upsert_customer(text, text, uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.paddle_upsert_subscription(text, text, uuid, text, text, text, text, timestamptz, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.paddle_upsert_customer(text, text, uuid, timestamptz) to service_role;
grant execute on function public.paddle_upsert_subscription(text, text, uuid, text, text, text, text, timestamptz, timestamptz, timestamptz) to service_role;
grant select on public.customers, public.subscriptions to service_role;
