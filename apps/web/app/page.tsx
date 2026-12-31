import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Hero } from '@/features/landing/hero';
import { LandingSections } from '@/features/landing/landing-sections';

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <LandingSections />
      </main>
      <SiteFooter />
    </div>
  );
}
