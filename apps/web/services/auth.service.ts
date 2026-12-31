import { getBrowserClientOrNull } from '@/lib/supabase/client';
import { SUPABASE_SETUP_MESSAGE } from '@/lib/supabase/config';

/**
 * Auth service. All calls go through the shared Supabase browser client.
 * Only the public anon key is used. Service-role credentials never reach the browser.
 */

function requireClient() {
  const client = getBrowserClientOrNull();
  if (!client) throw new Error(SUPABASE_SETUP_MESSAGE);
  return client;
}

export async function signUpWithEmail(input: {
  email: string;
  password: string;
  fullName: string;
  redirectTo: string;
}) {
  const client = requireClient();
  const { data, error } = await client.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { full_name: input.fullName },
      emailRedirectTo: input.redirectTo,
    },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function signInWithEmail(input: { email: string; password: string }) {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function signInWithGoogle(redirectTo: string) {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function requestPasswordReset(email: string, redirectTo: string) {
  const client = requireClient();
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw new Error(error.message);
}

export async function updatePassword(password: string) {
  const client = requireClient();
  const { error } = await client.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

export async function signOut() {
  const client = getBrowserClientOrNull();
  if (!client) return;
  await client.auth.signOut();
}
