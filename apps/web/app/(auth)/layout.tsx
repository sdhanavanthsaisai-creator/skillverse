import type { ReactNode } from 'react';
import { Gamepad2, Sparkles, Trophy } from 'lucide-react';
import { Logo } from '@/components/ui/logo';

const HIGHLIGHTS = [
  { icon: Sparkles, text: 'AI career roadmaps built from your skills and goals' },
  { icon: Gamepad2, text: 'Playable 3D voxel worlds with NPC guides' },
  { icon: Trophy, text: 'Real coding missions with XP, streaks and badges' },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative hidden overflow-hidden border-r border-line/60 bg-surface/40 p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-grid-voxel opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-primary/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <Logo />
        </div>

        <div className="relative max-w-md space-y-6">
          <p className="label-caps text-secondary">Your player hub</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-ink">
            Stop watching courses.{' '}
            <span className="text-gradient-brand">Start playing your way to your career.</span>
          </h1>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.text} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-bg/70 text-secondary">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  {item.text}
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative text-xs text-muted">
          Progress saves on this device. Sign in to keep your profile with your account.
        </p>
      </aside>

      <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="absolute left-4 top-4 lg:hidden">
          <Logo showTagline={false} />
        </div>
        <div className="w-full max-w-md pt-12 lg:pt-0">{children}</div>
      </main>
    </div>
  );
}
