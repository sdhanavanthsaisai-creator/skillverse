import type { Metadata } from 'next';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { MissionList } from '@/features/missions/mission-list';

export const metadata: Metadata = { title: 'Missions' };

export default function MissionsPage() {
  return (
    <ErrorBoundary>
      <MissionList />
    </ErrorBoundary>
  );
}
