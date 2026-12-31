'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/hooks/use-auth';
import { signUpWithEmail, signInWithGoogle } from '@/services/auth.service';
import { useUiStore } from '@/stores/ui-store';
import { AuthCard, AuthDivider, FormMessage, GoogleButton } from './auth-card';
import { safeNextPath } from './paths';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get('next') ?? '/onboarding');
  const { configured, setupMessage } = useAuth();
  const pushToast = useUiStore((state) => state.pushToast);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<'email' | 'google' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    if (fullName.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for your password.');
      return;
    }

    setError(null);
    setNotice(null);
    setLoading('email');
    try {
      const data = await signUpWithEmail({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      });

      if (data.session) {
        pushToast({
          tone: 'success',
          title: 'Account created',
          description: 'Let us build your roadmap.',
        });
        router.push(next);
        router.refresh();
        return;
      }

      setNotice(
        'Account created. Check your email to confirm your address, then sign in to continue.',
      );
      setLoading(null);
      setPassword('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign up failed. Try again.');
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
      setError(caught instanceof Error ? caught.message : 'Google sign up failed. Try again.');
      setLoading(null);
    }
  };

  return (
    <AuthCard
      title="Create your player account"
      subtitle="Start free. Build your roadmap in two minutes."
    >
      <div className="space-y-4">
        {!configured ? <FormMessage tone="info">{setupMessage}</FormMessage> : null}
        {error ? <FormMessage tone="error">{error}</FormMessage> : null}
        {notice ? <FormMessage tone="success">{notice}</FormMessage> : null}

        <GoogleButton
          onClick={handleGoogle}
          loading={loading === 'google'}
          disabled={Boolean(loading)}
        />
        <AuthDivider />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Full name" htmlFor="signup-name">
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Dhanavanth Sai"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              disabled={Boolean(loading)}
            />
          </Field>

          <Field label="Email" htmlFor="signup-email">
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={Boolean(loading)}
            />
          </Field>

          <Field label="Password" htmlFor="signup-password" hint="At least 8 characters.">
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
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

          <Button type="submit" className="w-full" disabled={Boolean(loading)}>
            {loading === 'email' ? (
              <Spinner />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            Create account
          </Button>
        </form>

        <p className="text-muted text-center text-sm">
          Already playing?{' '}
          <Link href="/login" className="text-primary-soft font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
