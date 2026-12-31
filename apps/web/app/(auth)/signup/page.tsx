import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Skeleton } from '@/components/ui/skeleton';
import { SignupForm } from '@/features/auth/signup-form';

export const metadata: Metadata = { title: 'Create account' };

export default function SignupPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
      <SignupForm />
    </Suspense>
  );
}
