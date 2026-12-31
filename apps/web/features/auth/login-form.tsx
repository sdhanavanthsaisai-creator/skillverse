'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/hooks/use-auth';
import { signInWithEmail, signInWithGoogle } from '@/services/auth.service';
import { useUiStore } from '@/stores/ui-store';
import { AuthCard, AuthDivider, FormMessage, GoogleButton } from './auth-card';
import { safeNextPath } from './paths';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get('next'));
  const { configured, setupMessage } = useAuth();
  const pushToast = useUiStore((state) => state.pushToast);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<'email' | 'google' | null>(null);
  const [error, setError] = useState<string | null>(
    searchParams.get('error') ? 'Sign in did not complete. Try again.' : null,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setError(null);
    setLoading('email');
    try {
      await signInWithEmail({ email: email.trim(), password });
      pushToast({
        tone: 'success',
        title: 'Welcome back!',
        description: 'Your adventure continues.',
      });
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign in failed. Try again.');
      setLoading(null);
    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    setError(null);
    setLoading('google');
    try {
      await signInWithGoogle(
        `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Google sign in failed. Try again.');
      setLoading(null);
    }
  };

  return (
    <AuthCard title="Welcome back, player" subtitle="Sign in to continue your adventure.">
      <div className="space-y-4">
        {!configured ? <FormMessage tone="info">{setupMessage}</FormMessage> : null}
        {error ? <FormMessage tone="error">{error}</FormMessage> : null}

        <GoogleButton
          onClick={handleGoogle}
          loading={loading === 'google'}
          disabled={Boolean(loading)}
        />
        <AuthDivider />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Email" htmlFor="login-email">
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={Boolean(loading)}
            />
          </Field>

          <Field label="Password" htmlFor="login-password">
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={Boolean(loading)}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="text-muted hover:text-ink absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 transition"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          <div className="flex items-center justify-end">
            <Link
              href="/forgot-password"
              className="text-secondary text-xs font-medium transition hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" disabled={Boolean(loading)}>
            {loading === 'email' ? <Spinner /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
            Sign in
          </Button>
        </form>

        <p className="text-muted text-center text-sm">
          New to SkillVerse?{' '}
          <Link href="/signup" className="text-primary-soft font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
