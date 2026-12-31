import { NextResponse, type NextRequest } from 'next/server';
import { getSupabasePublicConfig } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeNextPath } from '@/features/auth/paths';

/** OAuth and email-link callback. Exchanges the PKCE code for a session cookie. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = safeNextPath(url.searchParams.get('next'));

  if (!getSupabasePublicConfig() || !code) {
    return NextResponse.redirect(new URL('/login?error=auth_callback', url.origin));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/login?error=auth_callback', url.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/login?error=auth_callback', url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
