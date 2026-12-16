-- V1 early access waitlist: name + email + city, no auth required.
create table public.early_waitlist (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) >= 1 and char_length(name) <= 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  city text not null check (city in ('mumbai','delhi','bengaluru','jaipur')),
  created_at timestamptz not null default now(),
  unique (email)
);

alter table public.early_waitlist enable row level security;

-- Anyone can join (insert), no one can read (admins use service role key)
create policy "join early waitlist" on public.early_waitlist
  for insert with check (true);
