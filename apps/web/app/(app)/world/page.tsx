import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Skeleton } from '@/components/ui/skeleton';
import { WorldPage } from '@/features/game/world-page';

export const metadata: Metadata = { title: '3D Game World' };

export default function GameWorldPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-[560px] w-full rounded-3xl" />
        </div>
      }
    >
      <WorldPage />
    </Suspense>
  );
}
