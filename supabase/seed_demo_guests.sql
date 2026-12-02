-- Optional demo guests (run after 001_init.sql)
-- Replace invite/door codes as needed; tokens are examples for local testing.

insert into public.guests (
  event_id,
  full_name,
  phone,
  email,
  party_size,
  invite_token,
  door_code,
  rsvp_status
)
select
  e.id,
  v.full_name,
  v.phone,
  v.email,
  v.party_size,
  v.invite_token,
  v.door_code,
  v.rsvp_status::public.rsvp_status
from public.events e
cross join (
  values
    ('Adaeze Okonkwo', '+2348011111111', null, 2, 'demoTokenAdaezeOkokwo01', 'ADA123', 'pending'),
    ('Tunde Bakare', '+2348022222222', 'tunde@example.com', 1, 'demoTokenTundeBakare001', 'TUN456', 'accepted'),
    ('Chioma Eze', null, null, 1, 'demoTokenChiomaEze00001', 'CHI789', 'declined')
) as v(full_name, phone, email, party_size, invite_token, door_code, rsvp_status)
where e.name = 'Omotola Weds Akinsola'
  and not exists (
    select 1 from public.guests g where g.invite_token = v.invite_token
  );
