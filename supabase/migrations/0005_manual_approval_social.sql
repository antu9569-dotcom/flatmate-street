-- Run after 0004. New profiles stay hidden until an admin approves them.
-- She adds an Instagram or LinkedIn link (only admins see it), and her live check is recorded for review.

alter table public.private_details add column if not exists social text;
create policy "admins read private details" on public.private_details for select using (public.is_admin());

create or replace function public.submit_selfie() returns void language sql security definer set search_path = public as $$
  insert into public.verifications (user_id, email_verified, selfie_submitted_at, selfie_status)
  values (auth.uid(), true, now(), 'pending')
  on conflict (user_id) do update set selfie_submitted_at = now(), selfie_status = 'pending', email_verified = true,
    reviewed_by = null, reviewed_at = null;
$$;

-- Areas she types herself: one "other areas" group per city.
alter table public.profiles add column if not exists area_text text check (char_length(area_text) <= 60);
insert into public.areas (key, city, name)
select c || '-other', c, 'Other areas' from unnest(array['mumbai','delhi','gurugram','noida','ghaziabad','bengaluru','jaipur']) c
on conflict (key) do nothing;

-- Let the website reach the tables at all. Row-level security above still decides which rows each woman can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.areas to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.private_details, public.passes, public.blocks to authenticated;
grant select, insert on public.likes, public.messages, public.waitlist, public.reports to authenticated;
grant select on public.matches to authenticated;
grant select, update on public.verifications, public.areas to authenticated;
grant select on public.admins to authenticated;
grant usage, select on all sequences in schema public to authenticated;
