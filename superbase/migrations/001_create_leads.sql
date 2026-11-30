-- Leads API schema
-- Run in Supabase: SQL Editor -> New query -> paste -> Run

create extension if not exists "pgcrypto";

-- ---------- leads ----------
create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) > 0),
  -- stored normalized as E.164, e.g. +14165551234
  phone       text not null,
  email       text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  source      text not null
              check (source in ('website','instagram','facebook','phone','referral')),
  budget      numeric(12,2) check (budget is null or budget >= 0),
  looking_for text,
  status      text not null default 'new'
              check (status in ('new','contacted','qualified','closed_won','closed_lost')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Duplicate protection: same normalized phone can exist only once.
create unique index if not exists leads_phone_unique on public.leads (phone);

-- Fast filtering + stable pagination (newest first)
create index if not exists leads_status_created_idx on public.leads (status, created_at desc, id desc);
create index if not exists leads_source_created_idx on public.leads (source, created_at desc, id desc);
create index if not exists leads_created_idx        on public.leads (created_at desc, id desc);

-- ---------- notes (agents add many notes over time) ----------
create table if not exists public.lead_notes (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads(id) on delete cascade,
  note       text not null check (char_length(trim(note)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists lead_notes_lead_idx on public.lead_notes (lead_id, created_at);

-- ---------- auto-update updated_at ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- ---------- security ----------
-- RLS on with NO policies = anon/public key can read/write nothing.
-- Only our server (service-role key) can access the data, via the API.
alter table public.leads      enable row level security;
alter table public.lead_notes enable row level security;