import type { Metadata } from 'next';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { AssistantView } from '@/features/assistant/assistant-view';

export const metadata: Metadata = { title: 'AI Career Assistant' };

export default function AssistantPage() {
  return (
    <ErrorBoundary>
      <AssistantView />
    </ErrorBoundary>
  );
}
