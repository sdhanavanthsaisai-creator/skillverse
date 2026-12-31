'use client';

import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, MessageSquare, Trophy, X } from 'lucide-react';
import { formatMinutes } from '@skillverse/shared';
import type { WorldSpec } from '@skillverse/game-schema';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';
import { useTypewriter } from './use-typewriter';

/**
 * NPC dialogue panel. Text, mission details and rewards come from the world
 * specification (backend game spec), not from hardcoded strings in the UI.
 */
export function NpcDialogue({ world }: { world: WorldSpec }) {
  const router = useRouter();
  const npcId = useGameStore((state) => state.dialogueNpcId);
  const closeDialogue = useGameStore((state) => state.closeDialogue);
  const acceptMission = usePlayerStore((state) => state.acceptMission);
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const acceptedMissionIds = usePlayerStore((state) => state.acceptedMissionIds);

  const npc = npcId ? world.npcs.find((item) => item.id === npcId) : undefined;
  const mission = npc
    ? ((npc.missionId ? world.missions.find((item) => item.id === npc.missionId) : undefined) ??
      world.missions.find((item) => item.npcId === npc.id))
    : undefined;

  const completed = mission
    ? completedMissions.some((item) => item.missionId === mission.id)
    : false;
  const accepted = mission ? acceptedMissionIds.includes(mission.id) : false;
  const text = mission
    ? completed
      ? mission.dialogue.completed
      : accepted
        ? mission.dialogue.inProgress
        : mission.dialogue.offer
    : (npc?.greeting ?? '');
  const { shown, done } = useTypewriter(text, npcId);

  const openMission = () => {
    if (!mission) return;
    acceptMission(mission.id);
    closeDialogue();
    router.push(`/missions/${mission.id}?world=${world.id}`);
  };

  const reviewMission = () => {
    if (!mission) return;
    closeDialogue();
    router.push(`/missions/${mission.id}?world=${world.id}`);
  };

  return (
    <AnimatePresence>
      {npc ? (
        <motion.div
          key={npc.id}
          className="absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-5"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <div
            role="dialog"
            aria-label={`Dialogue with ${npc.name}`}
            className="border-line bg-bg/95 shadow-card w-full max-w-2xl rounded-2xl border p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold text-white"
                style={{ backgroundColor: npc.color, boxShadow: '0 4px 0 rgba(0,0,0,0.35)' }}
                aria-hidden="true"
              >
                {npc.name.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-ink text-sm font-bold">
                    {npc.name} <span className="text-muted font-medium">· {npc.role}</span>
                  </p>
                  <button
                    type="button"
                    onClick={closeDialogue}
                    className="text-muted hover:bg-surface-2 hover:text-ink rounded-lg p-1.5 transition"
                    aria-label="Close dialogue"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-ink/90 mt-1.5 min-h-[48px] text-sm leading-relaxed">
                  {shown}
                  {!done ? (
                    <span
                      className="animate-blink bg-secondary ml-0.5 inline-block h-4 w-1.5 translate-y-0.5"
                      aria-hidden="true"
                    />
                  ) : null}
                </p>
              </div>
            </div>

            {mission ? (
              <div className="border-line bg-surface/80 mt-4 rounded-xl border p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-ink text-sm font-bold">{mission.title}</p>
                  {completed ? (
                    <Badge tone="success">Completed</Badge>
                  ) : accepted ? (
                    <Badge tone="warning">Accepted</Badge>
                  ) : (
                    <Badge tone="primary">New mission</Badge>
                  )}
                </div>
                <p className="text-muted mt-1.5 text-xs leading-relaxed">{mission.objective}</p>
                <div className="text-muted mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                  <span className="capitalize">{mission.difficulty}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatMinutes(mission.estimatedMinutes)}
                  </span>
                  <span className="text-secondary inline-flex items-center gap-1 font-semibold">
                    <Trophy className="h-3 w-3" aria-hidden="true" />+{mission.xpReward} XP
                  </span>
                  <span>{mission.challenge.language}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {completed ? (
                    <Button variant="outline" size="sm" onClick={reviewMission}>
                      Review mission
                    </Button>
                  ) : (
                    <Button size="sm" onClick={openMission}>
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      {accepted ? 'Continue mission' : 'Accept mission'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={closeDialogue}>
                    Not now
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <Button variant="outline" size="sm" onClick={closeDialogue}>
                  Close
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
