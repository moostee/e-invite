-- Run this in Supabase SQL Editor to fix:
-- "permission denied for table events" (and guests)

grant usage on schema public to postgres, anon, authenticated, service_role;

grant all on table public.events to postgres, authenticated, service_role;
grant all on table public.guests to postgres, authenticated, service_role;

grant usage, select on all sequences in schema public to authenticated, service_role;

-- Keep anon off direct table access; public flows use security-definer RPCs
revoke all on table public.guests from anon;
revoke all on table public.events from anon;

grant execute on function public.get_guest_by_token(text) to anon, authenticated, service_role;
grant execute on function public.get_event_for_token(text) to anon, authenticated, service_role;
grant execute on function public.rsvp_by_token(text, public.rsvp_status, int) to anon, authenticated, service_role;
grant execute on function public.check_in_guest(text, text) to anon, authenticated, service_role;

-- Ensure RLS policies exist for authenticated admins
alter table public.events enable row level security;
alter table public.guests enable row level security;

drop policy if exists "Admins manage events" on public.events;
create policy "Admins manage events"
  on public.events for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admins manage guests" on public.guests;
create policy "Admins manage guests"
  on public.guests for all
  to authenticated
  using (true)
  with check (true);

-- Ensure the wedding event row exists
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
