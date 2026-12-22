-- =====================================================================
-- FlowMotion Commercial Database Schema (Supabase / PostgreSQL)
-- Jalankan SQL ini di Supabase SQL Editor untuk mengaktifkan mode produksi.
-- =====================================================================

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'agency')),
  credits integer not null default 15,
  renders_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile name"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Trigger otomatis buat profile saat user baru mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, plan, credits)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'free',
    15
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. License Keys (untuk jualan sekali bayar via Mayar / Lynk.id / WhatsApp)
create table if not exists public.license_keys (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  plan text not null default 'pro' check (plan in ('pro', 'agency')),
  credits_granted integer not null default 150,
  is_active boolean not null default true,
  redeemed_by uuid references public.profiles(id),
  redeemed_at timestamptz,
  buyer_email text,
  order_ref text,
  created_at timestamptz not null default now()
);

alter table public.license_keys enable row level security;

-- 3. Projects (simpan timeline JSON project user)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Project Baru',
  mode text not null default 'talking_head' check (mode in ('talking_head', 'no_video', 'clipper')),
  style_id text not null default 'editorial-serif',
  timeline_json jsonb not null default '{}'::jsonb,
  duration_sec numeric(8,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "Users can CRUD own projects"
  on public.projects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Credit Transactions (audit log kredit AI)
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null,
  action text not null check (action in ('direct', 'transcribe', 'broll', 'tts', 'redeem', 'topup', 'bonus')),
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.credit_transactions enable row level security;

create policy "Users can view own credit transactions"
  on public.credit_transactions for select
  using (auth.uid() = user_id);

-- 5. Orders (pencatatan webhook Mayar / Midtrans / Lynk.id)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_id text not null unique,
  buyer_email text not null,
  amount_idr integer not null,
  status text not null default 'paid',
  license_key_id uuid references public.license_keys(id),
  raw_payload jsonb,
  created_at timestamptz not null default now()
);

-- 6. Seed 3 contoh License Key untuk uji coba (hapus/ganti sebelum produksi)
insert into public.license_keys (code, plan, credits_granted)
values
  ('FLOW-PRO-2026-DEMO', 'pro', 150),
  ('FLOW-PRO-LAUNCH-001', 'pro', 150),
  ('FLOW-AGENCY-2026', 'agency', 500)
on conflict (code) do nothing;
