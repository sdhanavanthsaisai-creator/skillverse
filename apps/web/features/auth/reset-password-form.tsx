'use client';

import { useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/hooks/use-auth';
import { updatePassword } from '@/services/auth.service';
import { AuthCard, FormMessage } from './auth-card';

export function ResetPasswordForm() {
  const { configured, setupMessage, loading: authLoading, user } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (password.length < 8) {
      setError('Use at least 8 characters for your new password.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await updatePassword(password);
      setDone(true);
      setPassword('');
      setConfirm('');
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Could not update the password. Try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Set a new password for your SkillVerse account."
    >
      <div className="space-y-4">
        {!configured ? <FormMessage tone="info">{setupMessage}</FormMessage> : null}
        {!authLoading && configured && !user ? (
          <FormMessage tone="info">
            Open this page from the reset link in your email so we can verify your session.
          </FormMessage>
        ) : null}
        {error ? <FormMessage tone="error">{error}</FormMessage> : null}

        {done ? (
          <div className="space-y-4">
            <FormMessage tone="success">
              Your password is updated. You can now sign in with the new password.
            </FormMessage>
            <ButtonLink href="/login" className="w-full">
              Go to sign in
            </ButtonLink>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Field label="New password" htmlFor="new-password" hint="At least 8 characters.">
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                placeholder="New password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={loading}
              />
            </Field>
            <Field label="Confirm new password" htmlFor="confirm-password">
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat the password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                disabled={loading}
              />
            </Field>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Spinner /> : <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              Update password
            </Button>
          </form>
        )}
      </div>
    </AuthCard>
  );
}
