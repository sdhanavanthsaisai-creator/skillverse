import { Lock } from 'lucide-react';
import { ACHIEVEMENTS, cn } from '@skillverse/shared';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { achievementIcon } from '@/lib/icon-map';

const TIER_STYLES = {
  bronze: 'border-[#C98B5B]/40 bg-[#C98B5B]/10 text-[#E8B08A]',
  silver: 'border-[#AEB8D6]/40 bg-[#AEB8D6]/10 text-[#D5DCF0]',
  gold: 'border-warning/40 bg-warning/10 text-warning',
} as const;

export function AchievementsCard({ unlocked }: { unlocked: string[] }) {
  const sorted = [...ACHIEVEMENTS].sort((a, b) => {
    const aUnlocked = unlocked.includes(a.id) ? 0 : 1;
    const bUnlocked = unlocked.includes(b.id) ? 0 : 1;
    return aUnlocked - bUnlocked;
  });

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <CardLabel>Achievements</CardLabel>
          <CardTitle className="mt-1">Trophy shelf</CardTitle>
        </div>
        <span className="border-line bg-surface-2 text-ink rounded-full border px-2.5 py-1 text-xs font-semibold">
          {unlocked.length}/{ACHIEVEMENTS.length}
        </span>
      </div>

      <ul className="mt-4 space-y-2.5">
        {sorted.map((achievement) => {
          const isUnlocked = unlocked.includes(achievement.id);
          const Icon = achievementIcon(achievement.icon);
          return (
            <li
              key={achievement.id}
              className={cn(
                'flex items-center gap-3 rounded-xl border p-3 transition',
                isUnlocked ? 'border-line bg-surface-2/70' : 'border-line/60 bg-bg/40 opacity-70',
              )}
            >
              <span
                className={cn(
                  'grid h-9 w-9 shrink-0 place-items-center rounded-xl border',
                  isUnlocked
                    ? TIER_STYLES[achievement.tier]
                    : 'border-line bg-surface-2 text-muted',
                )}
              >
                {isUnlocked ? (
                  <Icon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-ink truncate text-sm font-semibold">{achievement.title}</p>
                <p className="text-muted truncate text-xs">{achievement.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
