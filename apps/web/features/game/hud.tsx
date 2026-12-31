'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Flag,
  Hand,
  Pause,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  formatNumber,
  levelFromXp,
  levelProgress,
} from '@skillverse/shared';
import type { WorldSpec } from '@skillverse/game-schema';
import { Progress } from '@/components/ui/progress';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';

function KeyCap({ children }: { children: string }) {
  return (
    <kbd className="inline-grid h-5 min-w-5 place-items-center rounded border border-line bg-bg/80 px-1.5 font-mono text-[10px] font-semibold text-ink">
      {children}
    </kbd>
  );
}

/** Unobtrusive game HUD: level, XP, mission progress, interaction prompt, pause. */
export function GameHud({ world }: { world: WorldSpec }) {
  const nearby = useGameStore((state) => state.nearby);
  const isPaused = useGameStore((state) => state.isPaused);
  const dialogueNpcId = useGameStore((state) => state.dialogueNpcId);
  const setPaused = useGameStore((state) => state.setPaused);
  const xp = usePlayerStore((state) => state.xp);
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const acceptedMissionIds = usePlayerStore((state) => state.acceptedMissionIds);

  const level = levelFromXp(xp);
  const completedIds = completedMissions.map((mission) => mission.missionId);
  const totalMissions = world.missions.length;
  const doneCount = world.missions.filter((mission) => completedIds.includes(mission.id)).length;

  const currentMission =
    world.missions.find(
      (mission) => !completedIds.includes(mission.id) && acceptedMissionIds.includes(mission.id),
    ) ??
    world.missions.find((mission) => !completedIds.includes(mission.id)) ??
    world.missions[totalMissions - 1];

  const nearbyNpc = nearby?.type === 'npc' ? world.npcs.find((npc) => npc.id === nearby.id) : undefined;
  const nearbyMission =
    nearby?.type === 'marker' ? world.missions.find((mission) => mission.id === nearby.id) : undefined;
  const nearbyMissionDone = nearbyMission ? completedIds.includes(nearbyMission.id) : false;
  const showPrompt = Boolean(nearbyNpc || nearbyMission) && !isPaused && !dialogueNpcId;

  const promptTitle = nearbyNpc
    ? `Talk to ${nearbyNpc.name}`
    : nearbyMission
      ? nearbyMissionDone
        ? `Review "${nearbyMission.title}"`
        : `Start mission: ${nearbyMission.title}`
      : '';
  const promptHint = nearbyNpc ? nearbyNpc.role : nearbyMission ? nearbyMission.objective : '';

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none p-3 sm:p-4">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="panel max-w-[250px] p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary">
            {world.subtitle}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-tight text-ink">{world.title}</p>
          <div className="mt-2.5 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <Zap className="h-3.5 w-3.5 text-primary-soft" aria-hidden="true" />
              LVL {level}
            </span>
            <span className="text-muted">·</span>
            <span className="text-muted">{formatNumber(xp)} XP</span>
          </div>
          <Progress className="mt-2 h-1.5" value={levelProgress(xp) * 100} label="Level progress" />
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Flag className="h-3 w-3 text-secondary" aria-hidden="true" />
              Missions {doneCount}/{totalMissions}
            </span>
            {doneCount === totalMissions ? (
              <span className="font-semibold text-success">World cleared</span>
            ) : (
              <span>{world.missions.length - doneCount} left</span>
            )}
          </div>
        </div>

        {currentMission ? (
          <div className="panel hidden max-w-sm p-3.5 md:block">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg border border-primary/35 bg-primary/15 text-primary-soft">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Current mission
                </p>
                <p className="truncate text-xs font-bold text-ink">{currentMission.title}</p>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">{currentMission.objective}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-secondary">
              <Trophy className="h-3 w-3" aria-hidden="true" />+{currentMission.xpReward} XP
            </p>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setPaused(true)}
          disabled={isPaused || Boolean(dialogueNpcId)}
          className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-bg/85 px-3.5 text-xs font-semibold text-ink transition hover:border-primary/60 disabled:opacity-50"
          aria-label="Pause game"
        >
          <Pause className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Pause</span>
          <KeyCap>Esc</KeyCap>
        </button>
      </div>

      {/* Bottom row */}
      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 sm:inset-x-4 sm:bottom-4">
        <AnimatePresence>
          {showPrompt ? (
            <motion.div
              key={`${nearby?.type}-${nearby?.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="panel pointer-events-auto flex max-w-md items-center gap-3 p-3"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-secondary/40 bg-secondary/10 text-secondary">
                {nearbyNpc ? (
                  <Hand className="h-4 w-4" aria-hidden="true" />
                ) : nearbyMissionDone ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <KeyCap>E</KeyCap>
                  {promptTitle}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">{promptHint}</p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="ml-auto hidden items-center gap-3 rounded-xl border border-line bg-bg/80 px-3.5 py-2 text-[11px] text-muted lg:flex">
          <span className="flex items-center gap-1.5">
            <KeyCap>W</KeyCap>
            <KeyCap>A</KeyCap>
            <KeyCap>S</KeyCap>
            <KeyCap>D</KeyCap>
            Move
          </span>
          <span className="flex items-center gap-1.5">
            <KeyCap>Shift</KeyCap>
            Sprint
          </span>
          <span className="flex items-center gap-1.5">
            <KeyCap>Space</KeyCap>
            Jump
          </span>
          <span className="text-muted/70">Click the world to look around</span>
        </div>
      </div>
    </div>
  );
}
