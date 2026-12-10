import { createClient } from '@supabase/supabase-js';

const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};

export const SUPABASE_URL =
  env.VITE_SUPABASE_URL?.trim() || 'https://SUPABASE_URL.supabase.co';

export const SUPABASE_ANON_KEY =
  env.VITE_SUPABASE_ANON_KEY?.trim() || 'SUPABASE_ANON_KEY';

export function isSupabasePlaceholder(): boolean {
  return (
    SUPABASE_URL.includes('SUPABASE_URL') ||
    SUPABASE_ANON_KEY === 'SUPABASE_ANON_KEY' ||
    SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY'
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
