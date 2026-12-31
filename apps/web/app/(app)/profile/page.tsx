import type { Metadata } from 'next';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { ProfileView } from '@/features/profile/profile-view';

export const metadata: Metadata = { title: 'Profile & Achievements' };

export default function ProfilePage() {
  return (
    <ErrorBoundary>
      <ProfileView />
    </ErrorBoundary>
  );
}
