import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { Logo } from '@/components/ui/logo';
import { OnboardingWizard } from '@/features/onboarding/onboarding-wizard';

export const metadata: Metadata = { title: 'Student onboarding' };

export default function OnboardingPage() {
  return (
    <div className="min-h-dvh">
      <header className="border-line/60 bg-bg/80 border-b">
        <div className="mx-auto flex h-[72px] w-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link
            href="/"
            className="text-muted hover:text-ink inline-flex items-center gap-1.5 text-sm font-medium transition"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 max-w-2xl">
          <p className="label-caps text-secondary">Student onboarding</p>
          <h1 className="text-ink mt-2 text-3xl font-bold tracking-tight">
            Let us shape your learning adventure.
          </h1>
          <p className="text-muted mt-2 text-sm leading-relaxed">
            Six short steps. Your answers power the AI roadmap, the career assistant and the
            missions you see in your worlds.
          </p>
        </div>

        <ErrorBoundary>
          <OnboardingWizard />
        </ErrorBoundary>
      </main>
    </div>
  );
}
