-- SkillClash database schema (run in Supabase SQL Editor)

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  ff_uid text not null default '',
  ff_name text not null default '',
  wallet_balance numeric(12, 2) not null default 0 check (wallet_balance >= 0),
  role text not null default 'user' check (role in ('user', 'admin')),
  age_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pools (one match = 50 players)
create table public.pools (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  scheduled_at timestamptz not null,
  entry_fee numeric(12, 2) not null default 10,
  per_kill_reward numeric(12, 2) not null default 7,
  max_players int not null default 50 check (max_players = 50),
  status text not null default 'open' check (
    status in ('draft', 'open', 'full', 'live', 'completed', 'cancelled')
  ),
  room_id text,
  room_password text,
  room_visible_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pool_registrations (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references public.pools(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  ff_uid text not null,
  ff_name text not null,
  entry_fee_paid numeric(12, 2) not null,
  status text not null default 'registered' check (
    status in ('registered', 'disqualified')
  ),
  created_at timestamptz not null default now(),
  unique (pool_id, user_id)
);

create table public.match_results (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references public.pools(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kills int not null default 0 check (kills >= 0),
  reward_amount numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pool_id, user_id)
);

create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12, 2) not null,
  type text not null check (
    type in ('deposit', 'entry_fee', 'kill_reward', 'refund', 'withdrawal', 'admin_credit')
  ),
  status text not null default 'completed' check (
    status in ('pending', 'completed', 'failed')
  ),
  reference_id text,
  description text,
  pool_id uuid references public.pools(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  upi_id text not null,
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected')
  ),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_pools_status on public.pools(status);
create index idx_pools_scheduled on public.pools(scheduled_at);
create index idx_registrations_pool on public.pool_registrations(pool_id);
create index idx_wallet_user on public.wallet_transactions(user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger pools_updated before update on public.pools
  for each row execute function public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.pools enable row level security;
alter table public.pool_registrations enable row level security;
alter table public.match_results enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.withdrawal_requests enable row level security;

create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles policies
create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Admins read all profiles" on public.profiles
  for select using (public.is_admin());

-- Pools: everyone reads open/full/live/completed; admins manage all
create policy "Anyone authenticated reads pools" on public.pools
  for select to authenticated using (true);
create policy "Admins insert pools" on public.pools
  for insert to authenticated with check (public.is_admin());
create policy "Admins update pools" on public.pools
  for update to authenticated using (public.is_admin());
create policy "Admins delete pools" on public.pools
  for delete to authenticated using (public.is_admin());

-- Registrations
create policy "Users read own registrations" on public.pool_registrations
  for select using (auth.uid() = user_id);
create policy "Admins read all registrations" on public.pool_registrations
  for select using (public.is_admin());
create policy "Users insert own registration" on public.pool_registrations
  for insert to authenticated with check (auth.uid() = user_id);

-- Match results
create policy "Users read own results" on public.match_results
  for select using (auth.uid() = user_id);
create policy "Admins manage results" on public.match_results
  for all using (public.is_admin());

-- Wallet
create policy "Users read own wallet tx" on public.wallet_transactions
  for select using (auth.uid() = user_id);
create policy "Admins read all wallet tx" on public.wallet_transactions
  for select using (public.is_admin());

-- Withdrawals
create policy "Users manage own withdrawals" on public.withdrawal_requests
  for all using (auth.uid() = user_id);
create policy "Admins read withdrawals" on public.withdrawal_requests
  for select using (public.is_admin());
create policy "Admins update withdrawals" on public.withdrawal_requests
  for update using (public.is_admin());
