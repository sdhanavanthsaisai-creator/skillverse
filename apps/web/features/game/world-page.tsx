'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { useMediaQuery } from '@/hooks/use-media-query';
import { resolveActiveWorld } from '@/lib/worlds';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';
import { GameHud } from './hud';
import { MobileWorldFallback } from './mobile-fallback';
import { NpcDialogue } from './npc-dialogue';
import { PauseMenu } from './pause-menu';

const GameCanvas = dynamic(() => import('./game-canvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-[#0B0F22]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-secondary" aria-hidden="true" />
        <p className="text-sm font-medium text-ink">Building voxel world...</p>
        <p className="text-xs text-muted">Loading terrain, NPCs and mission beacons.</p>
      </div>
    </div>
  ),
});

/**
 * 3D game page. The three.js canvas loads only on this route and only on
 * devices with a keyboard and mouse. HUD, dialogue and pause menu are DOM UI.
 */
export function WorldPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeWorldId = useGameStore((state) => state.activeWorldId);
  const customWorld = useGameStore((state) => state.customWorld);
  const setActiveWorld = useGameStore((state) => state.setActiveWorld);
  const exitWorld = useGameStore((state) => state.exitWorld);
  const recordWorldVisit = usePlayerStore((state) => state.recordWorldVisit);
  const acceptMission = usePlayerStore((state) => state.acceptMission);

  const isNarrow = useMediaQuery('(max-width: 767px)');
  const isCoarse = useMediaQuery('(pointer: coarse)');
  const canHover = useMediaQuery('(hover: hover)');
  const useFallback = isNarrow || (isCoarse && !canHover);

  const world = resolveActiveWorld(activeWorldId, customWorld);

  // ?world=<id> links (from the roadmap, dashboard or pause menu) select a world.
  const requestedWorld = searchParams.get('world');
  useEffect(() => {
    if (!requestedWorld || requestedWorld === activeWorldId) return;
    const target = resolveActiveWorld(requestedWorld, customWorld);
    if (target.id === requestedWorld) setActiveWorld(requestedWorld);
  }, [requestedWorld, activeWorldId, customWorld, setActiveWorld]);

  // Record the visit once per world and clear transient game state on exit.
  useEffect(() => {
    recordWorldVisit(world.id, world.title);
    return () => {
      exitWorld();
    };
  }, [world.id, world.title, recordWorldVisit, exitWorld]);

  // Global keys: E interacts, Esc closes dialogue or toggles pause.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      const store = useGameStore.getState();

      if (event.code === 'Escape') {
        if (store.dialogueNpcId) {
          store.closeDialogue();
          return;
        }
        store.setPaused(!store.isPaused);
        return;
      }

      if (event.code !== 'KeyE') return;
      if (store.isPaused || store.dialogueNpcId) return;

      const nearby = store.nearby;
      if (!nearby) return;

      if (nearby.type === 'npc') {
        store.openDialogue(nearby.id);
        return;
      }

      const mission = world.missions.find((item) => item.id === nearby.id);
      if (mission) {
        acceptMission(mission.id);
        store.closeDialogue();
        router.push(`/missions/${mission.id}?world=${world.id}`);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [world, router, acceptMission]);

  if (useFallback) {
    return <MobileWorldFallback world={world} />;
  }

  return (
    <div className="relative h-[calc(100dvh-132px)] min-h-[560px] overflow-hidden rounded-3xl border border-line/80 bg-[#0B0F22] shadow-card">
      <div className="absolute inset-0">
        <ErrorBoundary>
          <GameCanvas key={world.id} world={world} />
        </ErrorBoundary>
      </div>
      <GameHud world={world} />
      <NpcDialogue world={world} />
      <PauseMenu world={world} />
    </div>
  );
}
