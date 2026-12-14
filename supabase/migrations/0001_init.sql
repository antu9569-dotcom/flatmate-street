-- Flatmate street: first database setup.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run once on a new project.

-- ---------- Areas: where the waitlist opens one by one ----------
create table public.areas (
  key text primary key,                 -- e.g. 'mumbai-bandra'
  city text not null,                   -- e.g. 'mumbai'
  name text not null,                   -- e.g. 'Bandra'
  target int not null default 75,       -- verified women needed before matching opens
  is_open boolean not null default false
);

insert into public.areas (key, city, name) values
  ('mumbai-andheri','mumbai','Andheri'), ('mumbai-bandra','mumbai','Bandra'), ('mumbai-powai','mumbai','Powai'),
  ('delhi-saket','delhi','Saket'), ('delhi-lajpat-nagar','delhi','Lajpat Nagar'), ('delhi-hauz-khas','delhi','Hauz Khas'),
  ('gurugram-sector-43','gurugram','Sector 43'), ('gurugram-golf-course-road','gurugram','Golf Course Road'), ('gurugram-dlf-phase-3','gurugram','DLF Phase 3'),
  ('noida-sector-62','noida','Sector 62'), ('noida-sector-137','noida','Sector 137'), ('noida-sector-50','noida','Sector 50'),
  ('ghaziabad-indirapuram','ghaziabad','Indirapuram'), ('ghaziabad-vaishali','ghaziabad','Vaishali'), ('ghaziabad-raj-nagar-extension','ghaziabad','Raj Nagar Extension'),
  ('bengaluru-koramangala','bengaluru','Koramangala'), ('bengaluru-hsr-layout','bengaluru','HSR Layout'), ('bengaluru-indiranagar','bengaluru','Indiranagar'),
  ('jaipur-malviya-nagar','jaipur','Malviya Nagar'), ('jaipur-vaishali-nagar','jaipur','Vaishali Nagar'), ('jaipur-c-scheme','jaipur','C-Scheme');

-- ---------- Admins: people who review selfies and reports ----------
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- ---------- Profiles: what other women see ----------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  first_name text not null,
  age int not null check (age >= 18 and age <= 80),
  area_key text not null references public.areas,
  role text check (role in ('Working professional','Student')),
  looking text check (looking in ('A flatmate for my flat','A flat with a flatmate','Either')),
  budget int check (budget between 1000 and 200000),
  move_month text,
  vitals jsonb not null default '{}',     -- food, sleep, clean, guests, smoke, drink, pets, work
  likes text[] not null default '{}',
  prompts jsonb not null default '[]',    -- [{q, a}] x3
  photo_count int not null default 0,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------- Private details: never shown on a profile ----------
create table public.private_details (
  user_id uuid primary key references auth.users on delete cascade,
  phone text,
  created_at timestamptz not null default now()
);

-- ---------- Verification: only the system and admins write here ----------
create table public.verifications (
  user_id uuid primary key references auth.users on delete cascade,
  email_verified boolean not null default false,
  selfie_submitted_at timestamptz,
  selfie_status text not null default 'none' check (selfie_status in ('none','pending','approved','rejected')),
  reviewed_by uuid references auth.users,
  reviewed_at timestamptz
);

-- ---------- Waitlist ----------
create table public.waitlist (
  user_id uuid primary key references auth.users on delete cascade,
  area_key text not null references public.areas,
  invite_code text not null unique default substr(md5(random()::text), 1, 8),
  referred_by text,                       -- the invite code she arrived with
  points int not null default 0,          -- +1 for each invited friend who gets verified
  created_at timestamptz not null default now()
);

-- ---------- Likes, matches, messages, reports, blocks (used once an area opens) ----------
create table public.likes (
  id bigint generated always as identity primary key,
  from_user uuid not null references auth.users on delete cascade,
  to_user uuid not null references auth.users on delete cascade,
  target text not null,                   -- 'photo:2' or 'prompt:1'
  note text check (char_length(note) <= 200),
  created_at timestamptz not null default now(),
  unique (from_user, to_user)
);
create table public.matches (
  id bigint generated always as identity primary key,
  user_a uuid not null references auth.users on delete cascade,
  user_b uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_a, user_b)
);
create table public.messages (
  id bigint generated always as identity primary key,
  match_id bigint not null references public.matches on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null references auth.users on delete cascade,
  reported uuid not null references auth.users on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);
create table public.blocks (
  blocker uuid not null references auth.users on delete cascade,
  blocked uuid not null references auth.users on delete cascade,
  primary key (blocker, blocked)
);

-- ---------- Row-level security ----------
alter table public.areas enable row level security;
alter table public.admins enable row level security;
alter table public.profiles enable row level security;
alter table public.private_details enable row level security;
alter table public.verifications enable row level security;
alter table public.waitlist enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

create policy "areas readable by all" on public.areas for select using (true);
create policy "admins manage areas" on public.areas for update using (public.is_admin());
create policy "admins see admins" on public.admins for select using (public.is_admin());

-- A woman edits her own profile. Others see it only if she is approved and they are approved, in an open area of the same city.
create policy "own profile" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "approved women see approved profiles in open areas" on public.profiles for select using (
  exists (select 1 from public.verifications v where v.user_id = profiles.id and v.selfie_status = 'approved')
  and exists (select 1 from public.verifications me where me.user_id = auth.uid() and me.selfie_status = 'approved')
  and exists (select 1 from public.areas a where a.key = profiles.area_key and a.is_open)
  and not exists (select 1 from public.blocks b where (b.blocker = auth.uid() and b.blocked = profiles.id) or (b.blocker = profiles.id and b.blocked = auth.uid()))
);
create policy "admins read profiles" on public.profiles for select using (public.is_admin());

create policy "own private details" on public.private_details for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Verification: she can read her own row; only admins change it. Rows are created by the function below.
create policy "own verification" on public.verifications for select using (user_id = auth.uid());
create policy "admins read verifications" on public.verifications for select using (public.is_admin());
create policy "admins review" on public.verifications for update using (public.is_admin());

create policy "own waitlist row" on public.waitlist for select using (user_id = auth.uid());
create policy "join waitlist" on public.waitlist for insert with check (user_id = auth.uid() and points = 0);
create policy "admins read waitlist" on public.waitlist for select using (public.is_admin());

create policy "send likes" on public.likes for insert with check (from_user = auth.uid());
create policy "see likes I sent or got" on public.likes for select using (from_user = auth.uid() or to_user = auth.uid());
create policy "see my matches" on public.matches for select using (user_a = auth.uid() or user_b = auth.uid());
create policy "read my chats" on public.messages for select using (
  exists (select 1 from public.matches m where m.id = match_id and auth.uid() in (m.user_a, m.user_b)));
create policy "write my chats" on public.messages for insert with check (
  sender = auth.uid() and exists (select 1 from public.matches m where m.id = match_id and auth.uid() in (m.user_a, m.user_b)));
create policy "report" on public.reports for insert with check (reporter = auth.uid());
create policy "admins read reports" on public.reports for select using (public.is_admin());
create policy "own blocks" on public.blocks for all using (blocker = auth.uid()) with check (blocker = auth.uid());

-- ---------- Functions the website calls ----------
-- After her selfie is uploaded: marks it pending review.
create or replace function public.submit_selfie() returns void language sql security definer set search_path = public as $$
  insert into public.verifications (user_id, email_verified, selfie_submitted_at, selfie_status)
  values (auth.uid(), true, now(), 'pending')
  on conflict (user_id) do update set selfie_submitted_at = now(), selfie_status = 'pending', email_verified = true;
$$;

-- Her place in line in her area: invited friends first, then sign-up time.
create or replace function public.my_waitlist() returns table (area_name text, city text, "position" bigint, total bigint, target int, is_open boolean, invite_code text, points int)
language sql stable security definer set search_path = public as $$
  with mine as (select * from public.waitlist where user_id = auth.uid()),
  ranked as (
    select w.user_id, row_number() over (order by w.points desc, w.created_at) as pos
    from public.waitlist w, mine where w.area_key = mine.area_key
  )
  select a.name, a.city, r.pos, (select count(*) from public.waitlist w2 where w2.area_key = m.area_key), a.target, a.is_open, m.invite_code, m.points
  from mine m join public.areas a on a.key = m.area_key join ranked r on r.user_id = m.user_id;
$$;

-- When an admin approves a selfie, the woman who invited her moves up.
create or replace function public.reward_referrer() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.selfie_status = 'approved' and coalesce(old.selfie_status, 'none') <> 'approved' then
    update public.waitlist set points = points + 1
    where invite_code = (select referred_by from public.waitlist where user_id = new.user_id);
  end if;
  return new;
end $$;
create trigger on_selfie_approved after update on public.verifications for each row execute function public.reward_referrer();

-- A like back makes a match.
create or replace function public.make_match() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.likes where from_user = new.to_user and to_user = new.from_user) then
    insert into public.matches (user_a, user_b) values (least(new.from_user, new.to_user), greatest(new.from_user, new.to_user))
    on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_like after insert on public.likes for each row execute function public.make_match();

-- ---------- Photo storage ----------
-- 'photos': profile photos, private, served through short-lived signed links.
-- 'selfies': the one frame from the live check, readable only by admins.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false), ('selfies', 'selfies', false);

create policy "upload own photos" on storage.objects for insert with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "replace own photos" on storage.objects for update using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own photos" on storage.objects for delete using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "see own photos" on storage.objects for select using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "see photos of visible profiles" on storage.objects for select using (
  bucket_id = 'photos' and exists (select 1 from public.profiles p where p.id::text = (storage.foldername(name))[1]));
create policy "admins see photos" on storage.objects for select using (bucket_id in ('photos','selfies') and public.is_admin());
create policy "upload own selfie" on storage.objects for insert with check (bucket_id = 'selfies' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "replace own selfie" on storage.objects for update using (bucket_id = 'selfies' and (storage.foldername(name))[1] = auth.uid()::text);
