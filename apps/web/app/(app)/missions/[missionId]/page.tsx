import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { Skeleton } from '@/components/ui/skeleton';
import { MissionWorkspace } from '@/features/missions/mission-workspace';

export const metadata: Metadata = { title: 'Coding mission' };

export default function MissionPage() {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-10 w-72" />
            <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_330px]">
              <Skeleton className="h-[560px]" />
              <Skeleton className="h-[560px]" />
              <Skeleton className="h-[560px]" />
            </div>
          </div>
        }
      >
        <MissionWorkspace />
      </Suspense>
    </ErrorBoundary>
  );
}
