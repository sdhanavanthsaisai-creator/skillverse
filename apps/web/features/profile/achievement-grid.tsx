import { Lock } from 'lucide-react';
import { ACHIEVEMENTS, cn } from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { achievementIcon } from '@/lib/icon-map';

const TIER_BADGE = {
  bronze: 'warning',
  silver: 'neutral',
  gold: 'warning',
} as const;

const TIER_ICON = {
  bronze: 'border-[#C98B5B]/45 bg-[#C98B5B]/10 text-[#E8B08A]',
  silver: 'border-[#AEB8D6]/45 bg-[#AEB8D6]/10 text-[#D5DCF0]',
  gold: 'border-warning/45 bg-warning/10 text-warning',
} as const;

export function AchievementGrid({ unlocked }: { unlocked: string[] }) {
  const sorted = [...ACHIEVEMENTS].sort((a, b) => {
    const aUnlocked = unlocked.includes(a.id) ? 0 : 1;
    const bUnlocked = unlocked.includes(b.id) ? 0 : 1;
    return aUnlocked - bUnlocked;
  });

  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <CardLabel>Badges</CardLabel>
          <CardTitle className="mt-1">Achievements</CardTitle>
        </div>
        <Badge tone="secondary">
          {unlocked.length} of {ACHIEVEMENTS.length} unlocked
        </Badge>
      </div>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sorted.map((achievement) => {
          const isUnlocked = unlocked.includes(achievement.id);
          const Icon = achievementIcon(achievement.icon);
          return (
            <li
              key={achievement.id}
              className={cn(
                'flex flex-col gap-2.5 rounded-2xl border p-4 transition',
                isUnlocked ? 'border-line bg-surface-2/60' : 'border-line/60 bg-bg/40',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'grid h-11 w-11 place-items-center rounded-xl border',
                    isUnlocked
                      ? TIER_ICON[achievement.tier]
                      : 'border-line bg-surface-2 text-muted',
                  )}
                >
                  {isUnlocked ? (
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <Badge tone={isUnlocked ? TIER_BADGE[achievement.tier] : 'neutral'}>
                  {achievement.tier}
                </Badge>
              </div>
              <div>
                <p className={cn('text-sm font-bold', isUnlocked ? 'text-ink' : 'text-muted')}>
                  {achievement.title}
                </p>
                <p className="text-muted mt-1 text-xs leading-relaxed">{achievement.description}</p>
              </div>
              <p
                className={cn(
                  'mt-auto text-[11px] font-semibold uppercase tracking-wider',
                  isUnlocked ? 'text-success' : 'text-muted/70',
                )}
              >
                {isUnlocked ? 'Unlocked' : 'Locked'}
              </p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
