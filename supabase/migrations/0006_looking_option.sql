-- Run after 0005. Adds "A flatmate to find a flat with": two women who team up first and hunt for a flat together.
alter table public.profiles drop constraint if exists profiles_looking_check;
alter table public.profiles add constraint profiles_looking_check
  check (looking in ('A flatmate for my flat', 'A flat with a flatmate', 'A flatmate to find a flat with', 'Either'));

-- She must be able to read back her own selfie folder, or the upload (upsert) is refused.
create policy "see own selfie" on storage.objects for select using (bucket_id = 'selfies' and (storage.foldername(name))[1] = auth.uid()::text);
