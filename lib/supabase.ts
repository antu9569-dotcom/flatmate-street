import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Null until the two Supabase settings are added (see README). The street still works without them.
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
