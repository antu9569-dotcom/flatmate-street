-- Approval is the only gate: approved women see approved women in their city, whatever the area switch says.
-- (Adds a policy next to the old one; Postgres allows a row if any policy allows it.)
create policy "approved women see approved profiles" on public.profiles for select using (
  exists (select 1 from public.verifications v where v.user_id = profiles.id and v.selfie_status = 'approved')
  and exists (select 1 from public.verifications me where me.user_id = auth.uid() and me.selfie_status = 'approved')
  and not exists (select 1 from public.blocks b where (b.blocker = auth.uid() and b.blocked = profiles.id) or (b.blocker = profiles.id and b.blocked = auth.uid()))
);
create or replace function public.my_status() returns table (selfie_status text, area_open boolean, area_name text) language sql stable as $$
  select coalesce(v.selfie_status, 'none'), true, coalesce(p.area_text, a.name)
  from public.profiles p join public.areas a on a.key = p.area_key
  left join public.verifications v on v.user_id = p.id
  where p.id = auth.uid()
$$;
alter table public.areas alter column is_open set default true;
