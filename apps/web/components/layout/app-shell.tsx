'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Code,
  Flame,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Sparkles,
  Trophy,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  CAREER_MAP,
  cn,
  formatNumber,
  levelFromXp,
  levelProgress,
  levelTitle,
  toDayKey,
} from '@skillverse/shared';
import { Logo } from '@/components/ui/logo';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/use-auth';
import { avatarStyle } from '@/lib/avatars';
import { signOut } from '@/services/auth.service';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { href: '/roadmap', label: 'Skill Roadmap', icon: Map },
  { href: '/world', label: 'Game World', icon: Gamepad2 },
  { href: '/missions', label: 'Missions', icon: Code },
  { href: '/profile', label: 'Profile', icon: Trophy },
];

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const profile = usePlayerStore((state) => state.profile);
  const xp = usePlayerStore((state) => state.xp);
  const { configured, user } = useAuth();
  const pushToast = useUiStore((state) => state.pushToast);

  const level = levelFromXp(xp);
  const career = profile ? CAREER_MAP[profile.careerGoalId] : undefined;
  const avatar = avatarStyle(profile?.avatarId);

  const handleSignOut = async () => {
    try {
      await signOut();
      pushToast({
        tone: 'info',
        title: 'Signed out',
        description: 'Your local progress stays on this device.',
      });
      router.push('/');
    } catch {
      pushToast({ tone: 'error', title: 'Sign out failed', description: 'Try again in a moment.' });
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-line/60 flex h-[72px] items-center border-b px-5">
        <Logo href="/dashboard" />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="App navigation">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                active
                  ? 'bg-primary/15 text-ink'
                  : 'text-muted hover:bg-surface-2/80 hover:text-ink',
              )}
            >
              {active ? (
                <span className="bg-primary absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full" />
              ) : null}
              <Icon
                className={cn('h-[18px] w-[18px]', active ? 'text-primary-soft' : 'text-muted')}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-line/60 space-y-3 border-t p-4">
        <div className="border-line/80 bg-surface-2/60 rounded-2xl border p-3.5">
          {profile ? (
            <>
              <div className="flex items-center gap-3">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-white"
                  style={{ backgroundColor: avatar.color, boxShadow: `0 4px 0 ${avatar.shadow}` }}
                  aria-hidden="true"
                >
                  {profile.fullName.trim().charAt(0).toUpperCase() || 'S'}
                </span>
                <div className="min-w-0">
                  <p className="text-ink truncate text-sm font-semibold">
                    {profile.fullName || 'Player'}
                  </p>
                  <p className="text-muted truncate text-xs">
                    LVL {level} · {levelTitle(level)}
                  </p>
                </div>
              </div>
              {career ? (
                <p className="text-muted mt-3 truncate text-xs">
                  Goal: <span className="text-ink">{career.title}</span>
                </p>
              ) : null}
              <Progress className="mt-2" value={levelProgress(xp) * 100} label="Level progress" />
            </>
          ) : (
            <>
              <p className="text-ink text-sm font-semibold">Guest player</p>
              <p className="text-muted mt-1 text-xs leading-relaxed">
                Finish onboarding to build your personal roadmap.
              </p>
              <Link
                href="/onboarding"
                onClick={onNavigate}
                className="text-secondary mt-3 inline-flex text-xs font-semibold hover:underline"
              >
                Start onboarding →
              </Link>
            </>
          )}
        </div>

        {configured && user ? (
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-muted truncate text-xs" title={user.email ?? undefined}>
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-muted hover:bg-surface-2 hover:text-ink inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            onClick={onNavigate}
            className="text-muted hover:text-ink block rounded-lg px-2 py-1.5 text-xs font-medium transition"
          >
            Sign in to sync your account
          </Link>
        )}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const xp = usePlayerStore((state) => state.xp);
  const streak = usePlayerStore((state) => state.streak);
  const lastActiveDay = usePlayerStore((state) => state.lastActiveDay);
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const streakAlive = streak > 0 && lastActiveDay === toDayKey();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname, setMobileNavOpen]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[268px_minmax(0,1fr)]">
      <aside className="border-line/60 bg-bg/80 sticky top-0 hidden h-dvh border-r lg:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileNavOpen ? (
          <motion.div
            className="fixed inset-0 z-[70] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Close navigation"
              className="bg-bg/80 absolute inset-0 backdrop-blur-sm"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              className="border-line bg-bg shadow-card absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              aria-label="Mobile navigation"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="text-muted hover:bg-surface-2 hover:text-ink absolute right-3 top-4 z-10 rounded-lg p-2"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex min-w-0 flex-col">
        <header className="border-line/60 bg-bg/85 sticky top-0 z-40 flex h-[60px] items-center justify-between gap-3 border-b px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="border-line bg-surface/70 text-ink hover:border-primary/50 grid h-9 w-9 place-items-center rounded-lg border transition lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-muted hidden text-xs font-medium uppercase tracking-[0.18em] lg:inline">
              Player hub
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="border-line bg-surface/70 text-ink inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold">
              <Zap className="text-primary-soft h-3.5 w-3.5" aria-hidden="true" />
              {formatNumber(xp)} XP
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold',
                streakAlive
                  ? 'border-warning/40 bg-warning/10 text-warning'
                  : 'border-line bg-surface/70 text-muted',
              )}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {streak} day{streak === 1 ? '' : 's'}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
