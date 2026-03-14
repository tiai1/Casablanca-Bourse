-- TIAI Markets — Supabase Database Schema & RLS Policies
-- Run this in the Supabase SQL editor to set up your database

-- ============================================================
-- PORTFOLIOS
-- ============================================================
create table if not exists public.portfolios (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  description text,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null
);

alter table public.portfolios enable row level security;

create policy "Users can view their own portfolios"
  on public.portfolios for select
  using (auth.uid() = user_id);

create policy "Users can insert their own portfolios"
  on public.portfolios for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own portfolios"
  on public.portfolios for update
  using (auth.uid() = user_id);

create policy "Users can delete their own portfolios"
  on public.portfolios for delete
  using (auth.uid() = user_id);

-- ============================================================
-- HOLDINGS
-- ============================================================
create table if not exists public.holdings (
  id               uuid primary key default gen_random_uuid(),
  portfolio_id     uuid not null references public.portfolios(id) on delete cascade,
  ticker           text not null,
  company_name     text,
  quantity         numeric(18, 6) not null check (quantity > 0),
  average_buy_price numeric(18, 6) not null check (average_buy_price > 0),
  buy_date         date,
  notes            text,
  created_at       timestamptz default now() not null,
  updated_at       timestamptz default now() not null
);

alter table public.holdings enable row level security;

create policy "Users can view holdings of their portfolios"
  on public.holdings for select
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = holdings.portfolio_id
        and p.user_id = auth.uid()
    )
  );

create policy "Users can insert holdings into their portfolios"
  on public.holdings for insert
  with check (
    exists (
      select 1 from public.portfolios p
      where p.id = holdings.portfolio_id
        and p.user_id = auth.uid()
    )
  );

create policy "Users can update holdings in their portfolios"
  on public.holdings for update
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = holdings.portfolio_id
        and p.user_id = auth.uid()
    )
  );

create policy "Users can delete holdings from their portfolios"
  on public.holdings for delete
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = holdings.portfolio_id
        and p.user_id = auth.uid()
    )
  );

-- ============================================================
-- TRANSACTIONS
-- ============================================================
create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  ticker       text not null,
  type         text not null check (type in ('BUY', 'SELL')),
  quantity     numeric(18, 6) not null check (quantity > 0),
  price        numeric(18, 6) not null check (price > 0),
  date         date not null default current_date,
  fees         numeric(18, 6) default 0,
  notes        text,
  created_at   timestamptz default now() not null
);

alter table public.transactions enable row level security;

create policy "Users can view transactions of their portfolios"
  on public.transactions for select
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = transactions.portfolio_id
        and p.user_id = auth.uid()
    )
  );

create policy "Users can insert transactions into their portfolios"
  on public.transactions for insert
  with check (
    exists (
      select 1 from public.portfolios p
      where p.id = transactions.portfolio_id
        and p.user_id = auth.uid()
    )
  );

create policy "Users can update transactions in their portfolios"
  on public.transactions for update
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = transactions.portfolio_id
        and p.user_id = auth.uid()
    )
  );

create policy "Users can delete transactions from their portfolios"
  on public.transactions for delete
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = transactions.portfolio_id
        and p.user_id = auth.uid()
    )
  );

-- ============================================================
-- WATCHLISTS
-- ============================================================
create table if not exists public.watchlists (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  created_at timestamptz default now() not null
);

alter table public.watchlists enable row level security;

create policy "Users can view their own watchlists"
  on public.watchlists for select
  using (auth.uid() = user_id);

create policy "Users can insert their own watchlists"
  on public.watchlists for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own watchlists"
  on public.watchlists for update
  using (auth.uid() = user_id);

create policy "Users can delete their own watchlists"
  on public.watchlists for delete
  using (auth.uid() = user_id);

-- ============================================================
-- WATCHLIST ITEMS
-- ============================================================
create table if not exists public.watchlist_items (
  id           uuid primary key default gen_random_uuid(),
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  ticker       text not null,
  added_at     timestamptz default now() not null,
  unique (watchlist_id, ticker)
);

alter table public.watchlist_items enable row level security;

create policy "Users can view items of their watchlists"
  on public.watchlist_items for select
  using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
        and w.user_id = auth.uid()
    )
  );

create policy "Users can insert items into their watchlists"
  on public.watchlist_items for insert
  with check (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
        and w.user_id = auth.uid()
    )
  );

create policy "Users can delete items from their watchlists"
  on public.watchlist_items for delete
  using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_items.watchlist_id
        and w.user_id = auth.uid()
    )
  );

-- ============================================================
-- HELPER: auto-update updated_at
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger portfolios_updated_at
  before update on public.portfolios
  for each row execute procedure public.handle_updated_at();

create trigger holdings_updated_at
  before update on public.holdings
  for each row execute procedure public.handle_updated_at();
