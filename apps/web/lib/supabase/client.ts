import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabasePublicConfig, SUPABASE_SETUP_MESSAGE } from './config';

let browserClient: SupabaseClient | null = null;

/** Browser Supabase client using only the public anon key. */
export function getBrowserClient(): SupabaseClient {
  if (browserClient) return browserClient;
  const config = getSupabasePublicConfig();
  if (!config) throw new Error(SUPABASE_SETUP_MESSAGE);
  browserClient = createBrowserClient(config.url, config.anonKey);
  return browserClient;
}

/** Same client, or null when Supabase env vars are missing. */
export function getBrowserClientOrNull(): SupabaseClient | null {
  return getSupabasePublicConfig() ? getBrowserClient() : null;
}
