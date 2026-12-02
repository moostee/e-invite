-- Omotola Weds Akinsola — E-invite schema
-- Run in Supabase SQL Editor (or via supabase db push)

create extension if not exists "pgcrypto";

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  couple_names text not null,
  event_date date,
  venue_name text,
  venue_address text,
  dress_code text,
  created_at timestamptz not null default now()
);

do $$ begin
  create type public.rsvp_status as enum ('pending', 'accepted', 'declined');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  party_size int not null default 1 check (party_size >= 1 and party_size <= 10),
  rsvp_status public.rsvp_status not null default 'pending',
  invite_token text not null unique,
  door_code text not null unique,
  checked_in_at timestamptz,
  qr_storage_path text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists guests_event_id_idx on public.guests (event_id);
create index if not exists guests_rsvp_status_idx on public.guests (rsvp_status);
create index if not exists guests_door_code_idx on public.guests (door_code);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists guests_set_updated_at on public.guests;
create trigger guests_set_updated_at
before update on public.guests
for each row execute function public.set_updated_at();

-- Public invite lookup by token (anon can read one guest)
create or replace function public.get_guest_by_token(p_token text)
returns setof public.guests
language sql
security definer
set search_path = public
as $$
  select * from public.guests where invite_token = p_token limit 1;
$$;

create or replace function public.get_event_for_token(p_token text)
returns setof public.events
language sql
security definer
set search_path = public
as $$
  select e.*
  from public.events e
  join public.guests g on g.event_id = e.id
  where g.invite_token = p_token
  limit 1;
$$;

create or replace function public.rsvp_by_token(
  p_token text,
  p_status public.rsvp_status,
  p_party_size int default null
)
returns setof public.guests
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_status not in ('accepted', 'declined') then
    raise exception 'Invalid RSVP status';
  end if;

  return query
  update public.guests
  set
    rsvp_status = p_status,
    party_size = coalesce(
      least(greatest(coalesce(p_party_size, party_size), 1), 10),
      party_size
    ),
    updated_at = now()
  where invite_token = p_token
  returning *;
end;
$$;

create or replace function public.check_in_guest(
  p_token text default null,
  p_door_code text default null
)
returns table (
  ok boolean,
  reason text,
  guest_id uuid,
  full_name text,
  party_size int,
  rsvp_status public.rsvp_status,
  checked_in_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  g public.guests%rowtype;
begin
  if p_token is null and p_door_code is null then
    return query select false, 'missing_code'::text, null::uuid, null::text, null::int, null::public.rsvp_status, null::timestamptz;
    return;
  end if;

  select * into g
  from public.guests
  where (p_token is not null and invite_token = p_token)
     or (p_door_code is not null and upper(door_code) = upper(p_door_code))
  limit 1;

  if not found then
    return query select false, 'not_found'::text, null::uuid, null::text, null::int, null::public.rsvp_status, null::timestamptz;
    return;
  end if;

  if g.rsvp_status = 'declined' then
    return query select false, 'declined'::text, g.id, g.full_name, g.party_size, g.rsvp_status, g.checked_in_at;
    return;
  end if;

  if g.rsvp_status <> 'accepted' then
    return query select false, 'not_accepted'::text, g.id, g.full_name, g.party_size, g.rsvp_status, g.checked_in_at;
    return;
  end if;

  if g.checked_in_at is not null then
    return query select false, 'already_checked_in'::text, g.id, g.full_name, g.party_size, g.rsvp_status, g.checked_in_at;
    return;
  end if;

  update public.guests
  set checked_in_at = now(), updated_at = now()
  where id = g.id
  returning * into g;

  return query select true, 'checked_in'::text, g.id, g.full_name, g.party_size, g.rsvp_status, g.checked_in_at;
end;
$$;

alter table public.events enable row level security;
alter table public.guests enable row level security;

-- Authenticated admins: full access
create policy "Admins manage events"
  on public.events for all
  to authenticated
  using (true)
  with check (true);

create policy "Admins manage guests"
  on public.guests for all
  to authenticated
  using (true)
  with check (true);

-- Anon cannot directly select guests; use RPCs above
revoke all on public.guests from anon;
grant execute on function public.get_guest_by_token(text) to anon, authenticated;
grant execute on function public.get_event_for_token(text) to anon, authenticated;
grant execute on function public.rsvp_by_token(text, public.rsvp_status, int) to anon, authenticated;
grant execute on function public.check_in_guest(text, text) to authenticated, anon;

-- Seed wedding event (edit details as needed)
insert into public.events (name, couple_names, event_date, venue_name, venue_address, dress_code)
select
  'Omotola Weds Akinsola',
  'Omotola & Akinsola',
  '2026-12-20',
  'The Garden Pavilion',
  'Lagos, Nigeria',
  'Formal / Traditional attire welcome'
where not exists (
  select 1 from public.events where name = 'Omotola Weds Akinsola'
);

-- Storage bucket for QR PNGs (optional; app also generates QR on the fly)
insert into storage.buckets (id, name, public)
values ('guest-qrs', 'guest-qrs', true)
on conflict (id) do nothing;

create policy "Public read guest QRs"
  on storage.objects for select
  to public
  using (bucket_id = 'guest-qrs');

create policy "Authenticated upload guest QRs"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'guest-qrs');

create policy "Authenticated update guest QRs"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'guest-qrs');
