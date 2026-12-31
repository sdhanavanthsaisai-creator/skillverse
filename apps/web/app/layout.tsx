import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { AppProviders } from '@/components/providers/app-providers';

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'SkillVerse — Stop watching courses. Start playing your way to your career.',
    template: '%s · SkillVerse',
  },
  description:
    'Your career goals become personalized learning adventures. Learn real skills through AI-generated interactive games.',
  keywords: [
    'gamified learning',
    'learn programming',
    '3D coding game',
    'AI career roadmap',
    'Python',
    'Java',
    'JavaScript',
    'DSA',
  ],
  openGraph: {
    title: 'SkillVerse — Learn programming by playing 3D worlds',
    description:
      'AI-powered career roadmaps, playable voxel worlds and real coding missions for students.',
    type: 'website',
    url: appUrl,
    siteName: 'SkillVerse',
  },
};

export const viewport: Viewport = {
  themeColor: '#090B16',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
