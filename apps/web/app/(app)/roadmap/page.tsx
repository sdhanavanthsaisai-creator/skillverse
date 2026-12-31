import type { Metadata } from 'next';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { RoadmapView } from '@/features/roadmap/roadmap-view';

export const metadata: Metadata = { title: 'Skill Roadmap' };

export default function RoadmapPage() {
  return (
    <ErrorBoundary>
      <RoadmapView />
    </ErrorBoundary>
  );
}
