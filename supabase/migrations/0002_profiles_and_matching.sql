-- Run after 0001_init.sql. Adds the Hinge-style profile details, passes, a daily like limit,
-- the browse feed and live chat.

-- ---------- More on her profile ----------
alter table public.profiles
  add column job text,                                  -- "Works as" or "Studies"
  add column hometown text,
  add column languages text[] not null default '{}',
  add column room jsonb,                                -- {rent, deposit, furnished, bhk} when she has a room to offer
  add column room_photo_count int not null default 0;

-- ---------- Passes: profiles she said no to, so they do not come back ----------
create table public.passes (
  from_user uuid not null references auth.users on delete cascade,
  to_user uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_user, to_user)
);
alter table public.passes enable row level security;
create policy "own passes" on public.passes for all using (from_user = auth.uid()) with check (from_user = auth.uid());

-- ---------- Likes: 8 a day, and only on a profile she is allowed to see ----------
-- Runs as the woman liking, so the profile rules decide what "allowed to see" means.
create or replace function public.check_like() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.likes where from_user = new.from_user and created_at > now() - interval '1 day') >= 8 then
    raise exception 'You have used today''s 8 likes. More tomorrow.';
  end if;
  if not exists (select 1 from public.profiles where id = new.to_user) then
    raise exception 'This profile is not available.';
  end if;
  return new;
end $$;
create trigger before_like before insert on public.likes for each row execute function public.check_like();

-- ---------- Browse feed: verified women in her city she has not liked or passed, her own area first ----------
create or replace function public.browse_feed() returns setof public.profiles language sql stable as $$
  with me as (select p.area_key, a.city from public.profiles p join public.areas a on a.key = p.area_key where p.id = auth.uid())
  select p.* from public.profiles p join public.areas a on a.key = p.area_key, me
  where p.id <> auth.uid() and a.city = me.city
    and not exists (select 1 from public.likes l where l.from_user = auth.uid() and l.to_user = p.id)
    and not exists (select 1 from public.passes x where x.from_user = auth.uid() and x.to_user = p.id)
    and not exists (select 1 from public.matches m where (m.user_a = auth.uid() and m.user_b = p.id) or (m.user_b = auth.uid() and m.user_a = p.id))
  order by (p.area_key = me.area_key) desc, p.created_at desc
  limit 20
$$;

-- ---------- Where she stands: is she verified, and is her area open? ----------
create or replace function public.my_status() returns table (selfie_status text, area_open boolean, area_name text) language sql stable as $$
  select coalesce(v.selfie_status, 'none'), a.is_open, a.name
  from public.profiles p join public.areas a on a.key = p.area_key
  left join public.verifications v on v.user_id = p.id
  where p.id = auth.uid()
$$;

-- ---------- Live chat ----------
alter publication supabase_realtime add table public.messages;
