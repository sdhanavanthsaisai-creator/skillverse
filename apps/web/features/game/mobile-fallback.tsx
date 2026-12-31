'use client';

import { CheckCircle2, Clock, Gamepad2, Keyboard, Play, Trophy } from 'lucide-react';
import { formatMinutes } from '@skillverse/shared';
import type { WorldSpec } from '@skillverse/game-schema';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/misc';
import { usePlayerStore } from '@/stores/player-store';

/**
 * Graceful fallback for phones and touch-only devices. The 3D world is
 * desktop-first, so mobile players get the world overview and mission list.
 */
export function MobileWorldFallback({ world }: { world: WorldSpec }) {
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const completedIds = completedMissions.map((mission) => mission.missionId);
  const doneCount = world.missions.filter((mission) => completedIds.includes(mission.id)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={world.subtitle}
        title={world.title}
        description={world.description}
        actions={
          <>
            <Badge tone={world.source === 'ai' ? 'secondary' : 'neutral'}>
              {world.source === 'ai' ? 'AI generated' : 'Built-in world'}
            </Badge>
            <Badge tone="primary">
              {doneCount}/{world.missions.length} missions done
            </Badge>
          </>
        }
      />

      <Card className="border-secondary/30 bg-secondary/[0.05]">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-secondary/35 bg-secondary/10 text-secondary">
            <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <CardTitle>Open the 3D world on a laptop or desktop</CardTitle>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              The voxel world uses WASD movement and mouse camera controls, so it needs a keyboard
              and mouse. On this device you can still read the mission briefs and solve every
              coding challenge.
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                WASD + mouse
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                E to interact
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Esc to pause
              </span>
            </p>
          </div>
        </div>
      </Card>

      <div>
        <CardLabel>Missions in this world</CardLabel>
        <ul className="mt-3 space-y-3">
          {world.missions.map((mission) => {
            const done = completedIds.includes(mission.id);
            return (
              <li key={mission.id} className="panel p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{mission.title}</CardTitle>
                      {done ? (
                        <Badge tone="success">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Completed
                        </Badge>
                      ) : (
                        <Badge tone="primary">Open</Badge>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{mission.summary}</p>
                  </div>
                  <ButtonLink href={`/missions/${mission.id}?world=${world.id}`} size="sm">
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {done ? 'Review' : 'Start mission'}
                  </ButtonLink>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span className="capitalize">{mission.difficulty}</span>
                  <span>{formatMinutes(mission.estimatedMinutes)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                    <Trophy className="h-3 w-3" aria-hidden="true" />+{mission.xpReward} XP
                  </span>
                  <span>{mission.challenge.language}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/missions" variant="outline">
          All missions
        </ButtonLink>
        <ButtonLink href="/dashboard" variant="ghost">
          Back to dashboard
        </ButtonLink>
      </div>
    </div>
  );
}
