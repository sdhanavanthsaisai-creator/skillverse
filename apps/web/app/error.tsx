'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error:', error);
  }, [error]);

  return (
    <div className="mx-auto grid min-h-dvh w-full max-w-xl place-items-center px-4">
      <div className="panel flex w-full flex-col items-center gap-4 p-8 text-center">
        <span className="border-warning/40 bg-warning/10 grid h-14 w-14 place-items-center rounded-2xl border">
          <AlertTriangle className="text-warning h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-ink text-2xl font-bold">This screen hit a snag.</h1>
        <p className="text-muted max-w-md text-sm leading-relaxed">
          Reload the screen to continue. If the problem stays, return to your dashboard.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href="/dashboard" variant="outline">
            Back to dashboard
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
