-- Waitlist of getklar.org/grandmode.
--
-- NOT the Klar hub: this runs in project ptkexxtsvdgmspuhlsls (formerly Nanite /
-- Klar OS), which carries Grandmode since 2026-12-18 (Alain: "nanite kannst du
-- wiederverwenden"). Postwerk and the Klar OS leftovers live there too.
--
-- anon may insert and nothing else. The public schema's default privileges hand
-- anon every right on a new table, so they are revoked first and insert comes
-- back for three columns only: id and created_at stay with their defaults.

create table public.grandmode_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 320 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  source text check (char_length(source) <= 100),
  user_agent text check (char_length(user_agent) <= 500),
  created_at timestamptz not null default now()
);

create unique index grandmode_waitlist_email_key on public.grandmode_waitlist (lower(email));

alter table public.grandmode_waitlist enable row level security;

revoke all on table public.grandmode_waitlist from anon, authenticated;
grant insert (email, source, user_agent) on table public.grandmode_waitlist to anon;

create policy "anon may join the waitlist" on public.grandmode_waitlist
  for insert to anon with check (true);
