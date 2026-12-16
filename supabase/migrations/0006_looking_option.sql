-- Run after 0005. Adds "A flatmate to find a flat with": two women who team up first and hunt for a flat together.
alter table public.profiles drop constraint if exists profiles_looking_check;
alter table public.profiles add constraint profiles_looking_check
  check (looking in ('A flatmate for my flat', 'A flat with a flatmate', 'A flatmate to find a flat with', 'Either'));
