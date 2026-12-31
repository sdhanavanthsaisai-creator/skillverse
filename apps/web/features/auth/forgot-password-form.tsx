'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/hooks/use-auth';
import { requestPasswordReset } from '@/services/auth.service';
import { AuthCard, FormMessage } from './auth-card';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordForm() {
  const { configured, setupMessage } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await requestPasswordReset(
        email.trim(),
        `${window.location.origin}/auth/callback?next=/reset-password`,
      );
      setSent(true);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Could not send the reset email. Try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your account email and we will send a secure reset link."
    >
      <div className="space-y-4">
        {!configured ? <FormMessage tone="info">{setupMessage}</FormMessage> : null}
        {error ? <FormMessage tone="error">{error}</FormMessage> : null}

        {sent ? (
          <div className="space-y-4">
            <FormMessage tone="success">
              If an account exists for <strong>{email.trim()}</strong>, a reset link is on the way.
              Open the link in that email to choose a new password.
            </FormMessage>
            <ButtonLink href="/login" variant="outline" className="w-full">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to sign in
            </ButtonLink>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Field label="Email" htmlFor="reset-email">
              <div className="relative">
                <Mail
                  className="text-muted pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  aria-hidden="true"
                />
                <Input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={loading}
                  className="pl-10"
                />
              </div>
            </Field>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Spinner /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
              Send reset link
            </Button>

            <p className="text-muted text-center text-sm">
              Remembered it?{' '}
              <Link href="/login" className="text-primary-soft font-semibold hover:underline">
                Back to sign in
              </Link>
            </p>
          </form>
        )}
      </div>
    </AuthCard>
  );
}
