import Link from 'next/link';
import { Flame, Zap } from 'lucide-react';
import {
  CAREER_MAP,
  formatNumber,
  levelFromXp,
  levelProgress,
  levelTitle,
  toDayKey,
  xpForNextLevel,
  type StudentProfile,
} from '@skillverse/shared';
import { Card, CardLabel } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { avatarStyle } from '@/lib/avatars';

export function PlayerCard({
  profile,
  xp,
  streak,
  lastActiveDay,
}: {
  profile: StudentProfile;
  xp: number;
  streak: number;
  lastActiveDay: string | null;
}) {
  const level = levelFromXp(xp);
  const career = CAREER_MAP[profile.careerGoalId];
  const avatar = avatarStyle(profile.avatarId);
  const streakAlive = streak > 0 && lastActiveDay === toDayKey();

  return (
    <Card>
      <CardLabel>Player card</CardLabel>
      <div className="mt-4 flex items-center gap-4">
        <span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold text-white"
          style={{ backgroundColor: avatar.color, boxShadow: `0 6px 0 ${avatar.shadow}` }}
          aria-hidden="true"
        >
          {profile.fullName.trim().charAt(0).toUpperCase() || 'S'}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-ink">{profile.fullName || 'Player'}</p>
          <p className="truncate text-sm text-muted">
            {career ? career.title : 'Career explorer'}
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-secondary">
            LVL {level} · {levelTitle(level)}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Zap className="h-3.5 w-3.5 text-primary-soft" aria-hidden="true" />
            {formatNumber(xp)} XP
          </span>
          <span>{xpForNextLevel(xp)} XP to level {level + 1}</span>
        </div>
        <Progress className="mt-2" value={levelProgress(xp) * 100} label="Level progress" />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5">
        <span className="inline-flex items-center gap-2 text-sm text-ink">
          <Flame
            className={streakAlive ? 'h-4 w-4 text-warning' : 'h-4 w-4 text-muted'}
            aria-hidden="true"
          />
          {streak} day streak
        </span>
        <span className="text-xs text-muted">{streakAlive ? 'Active today' : 'Play today to start'}</span>
      </div>

      <Link
        href="/onboarding"
        className="mt-4 inline-flex text-xs font-semibold text-secondary hover:underline"
      >
        Edit profile and goals →
      </Link>
    </Card>
  );
}
