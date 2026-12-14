import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

function make(): SupabaseClient | null {
  if (!url || !key) return null;
  if (!/^https:\/\/[^\s/]+$/.test(url)) {
    // A wrong value should not break the whole site: sign-up just stays off until it is fixed.
    console.warn('NEXT_PUBLIC_SUPABASE_URL should look like https://xxxx.supabase.co');
    return null;
  }
  return createClient(url, key);
}

// Null until the two Supabase settings are added correctly (see README). The street still works without them.
export const supabase: SupabaseClient | null = make();
