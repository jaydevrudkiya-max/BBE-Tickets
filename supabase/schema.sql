-- BBE Tickets: multi-event booking platform
create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  city text,
  status text not null default 'draft' check (status in ('draft','published','closed','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  phone_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','event_manager','booking_executive')),
  event_id uuid references public.events(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(user_id,event_id)
);

create table if not exists public.booking_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id),
  code text not null,
  name text not null,
  item_type text not null check (item_type in ('ticket','stall','sponsorship')),
  description text,
  price_paise bigint not null check (price_paise >= 0),
  inventory integer,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(event_id,code)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  event_id uuid not null references public.events(id),
  customer_id uuid not null references auth.users(id),
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'payment_pending' check (status in ('draft','payment_pending','confirmed','payment_failed','expired','cancelled','refunded')),
  payment_status text not null default 'created' check (payment_status in ('created','authorized','captured','failed','refunded')),
  subtotal_paise bigint not null check (subtotal_paise >= 0),
  total_paise bigint not null check (total_paise >= 0),
  currency text not null default 'INR',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  payment_method text,
  paid_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_lines (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  item_id uuid not null references public.booking_items(id),
  item_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_paise bigint not null check (unit_price_paise >= 0),
  line_total_paise bigint not null check (line_total_paise >= 0)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  provider text not null default 'razorpay',
  provider_order_id text not null,
  provider_payment_id text unique,
  amount_paise bigint not null,
  currency text not null default 'INR',
  status text not null default 'created',
  method text,
  raw_event jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete cascade,
  channel text not null check (channel in ('dashboard','email')),
  subject text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  event_id uuid references public.events(id),
  booking_id uuid references public.bookings(id),
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists bookings_event_created_idx on public.bookings(event_id,created_at desc);
create index if not exists bookings_customer_idx on public.bookings(customer_id,created_at desc);
create index if not exists payments_order_idx on public.payments(provider_order_id);

-- RLS is enabled on every table. Sensitive writes are performed by server-side
-- functions using the service role key, never from browser code.
alter table public.events enable row level security;
alter table public.profiles enable row level security;
alter table public.team_members enable row level security;
alter table public.booking_items enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_lines enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy "published events are public" on public.events for select using (status='published');
create policy "active items are public" on public.booking_items for select using (active=true);
create policy "users read own profile" on public.profiles for select to authenticated using (id=auth.uid());
create policy "users update own profile" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
create policy "customers read own bookings" on public.bookings for select to authenticated using (customer_id=auth.uid());
create policy "customers read own booking lines" on public.booking_lines for select to authenticated using (
  exists(select 1 from public.bookings b where b.id=booking_id and b.customer_id=auth.uid())
);
create policy "customers read own payments" on public.payments for select to authenticated using (
  exists(select 1 from public.bookings b where b.id=booking_id and b.customer_id=auth.uid())
);
create policy "users read own notifications" on public.notifications for select to authenticated using (user_id=auth.uid());
create policy "users mark own notifications read" on public.notifications for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

-- Team data access is intentionally server-mediated. Do not grant broad table
-- access to team_members or audit_logs from the browser. Add reviewed policies
-- only after team provisioning and role checks are deployed.

insert into public.events(slug,name,starts_at,ends_at,city,status)
values ('aflaatoon-bazaar','Aflaatoon Bazaar','2027-02-12T00:00:00+05:30','2027-02-15T00:00:00+05:30','Rajkot, Gujarat','draft')
on conflict (slug) do nothing;
