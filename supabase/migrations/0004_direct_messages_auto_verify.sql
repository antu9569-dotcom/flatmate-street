-- Run after 0003. Three changes:
-- 1. No more matching: a message to a profile (on a photo, a prompt, or the profile itself) opens a chat at once.
-- 2. Women in a chat can always see each other's profile and photos, unless one of them blocks the other.
-- 3. A selfie that passes the live check is approved at once; admins spot-check afterwards and can reject.

-- ---------- 1. Every message opens a chat ----------
alter table public.likes add constraint likes_note_required check (note is not null and char_length(trim(note)) > 0) not valid;

create or replace function public.check_like() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.likes where from_user = new.from_user and created_at > now() - interval '1 day') >= 10 then
    raise exception 'You have started 10 new chats today. More tomorrow.';
  end if;
  if not exists (select 1 from public.profiles where id = new.to_user) then
    raise exception 'This profile is not available.';
  end if;
  return new;
end $$;

create or replace function public.make_match() returns trigger language plpgsql security definer set search_path = public as $$
declare chat_id bigint;
begin
  insert into public.matches (user_a, user_b) values (least(new.from_user, new.to_user), greatest(new.from_user, new.to_user))
  on conflict (user_a, user_b) do nothing;
  select id into chat_id from public.matches where user_a = least(new.from_user, new.to_user) and user_b = greatest(new.from_user, new.to_user);
  if new.note is not null and char_length(trim(new.note)) > 0 then
    insert into public.messages (match_id, sender, body) values (chat_id, new.from_user, new.note);
  end if;
  return new;
end $$;

-- ---------- 2. Chat partners keep seeing each other's profile ----------
create policy "chat partners see each other" on public.profiles for select using (
  exists (select 1 from public.matches m where (m.user_a = auth.uid() and m.user_b = profiles.id) or (m.user_b = auth.uid() and m.user_a = profiles.id))
  and not exists (select 1 from public.blocks b where (b.blocker = auth.uid() and b.blocked = profiles.id) or (b.blocker = profiles.id and b.blocked = auth.uid()))
);

-- ---------- 3. Selfie approved as soon as the live check passes ----------
create or replace function public.submit_selfie() returns void language sql security definer set search_path = public as $$
  insert into public.verifications (user_id, email_verified, selfie_submitted_at, selfie_status)
  values (auth.uid(), true, now(), 'approved')
  on conflict (user_id) do update set selfie_submitted_at = now(), selfie_status = 'approved', email_verified = true,
    reviewed_by = null, reviewed_at = null;
$$;

-- The referral point is earned on approval; the old trigger only fired on update, so cover inserts too.
drop trigger if exists on_selfie_approved on public.verifications;
create trigger on_selfie_approved after insert or update on public.verifications for each row execute function public.reward_referrer();

-- Approve anyone who was waiting for a manual check.
update public.verifications set selfie_status = 'approved' where selfie_status = 'pending';
