'use client';

import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Home,
  ListChecks,
  MousePointer2,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { WorldSpec } from '@skillverse/game-schema';
import { Button, ButtonLink } from '@/components/ui/button';
import { listWorlds } from '@/lib/worlds';
import { useGameStore } from '@/stores/game-store';

const CONTROLS = [
  ['W A S D', 'Move around the world'],
  ['Mouse', 'Look around (click the world to capture the mouse)'],
  ['Shift', 'Sprint'],
  ['Space', 'Jump'],
  ['E', 'Talk to NPCs and use mission beacons'],
  ['Esc', 'Pause or resume'],
];

/** Pause overlay with resume, reset, world switcher and exit. */
export function PauseMenu({ world }: { world: WorldSpec }) {
  const router = useRouter();
  const isPaused = useGameStore((state) => state.isPaused);
  const dialogueNpcId = useGameStore((state) => state.dialogueNpcId);
  const customWorld = useGameStore((state) => state.customWorld);
  const setPaused = useGameStore((state) => state.setPaused);
  const requestReset = useGameStore((state) => state.requestReset);
  const setActiveWorld = useGameStore((state) => state.setActiveWorld);
  const open = isPaused && !dialogueNpcId;
  const worlds = listWorlds(customWorld);

  const switchWorld = (nextWorldId: string) => {
    if (nextWorldId !== world.id) {
      setActiveWorld(nextWorldId);
      router.replace(`/world?world=${encodeURIComponent(nextWorldId)}`);
    }
    setPaused(false);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-bg/75 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Game paused"
            className="panel w-full max-w-lg p-5 sm:p-6"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="label-caps text-secondary">Paused</p>
                <h2 className="mt-0.5 text-xl font-bold tracking-tight text-ink">{world.title}</h2>
              </div>
              <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-muted">
                Esc to resume
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={() => setPaused(false)}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  requestReset();
                  setPaused(false);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset position
              </Button>
              <ButtonLink href="/missions" variant="ghost">
                <ListChecks className="h-4 w-4" aria-hidden="true" />
                Missions
              </ButtonLink>
              <ButtonLink href="/dashboard" variant="ghost">
                <Home className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </ButtonLink>
            </div>

            <p className="mt-3 flex items-start gap-2 rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-xs leading-relaxed text-muted">
              <MousePointer2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
              After you resume, click the world once to capture the mouse and look around.
            </p>

            <div className="mt-5">
              <p className="label-caps">Worlds</p>
              <ul className="mt-2 space-y-2">
                {worlds.map((item) => {
                  const active = item.id === world.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => switchWorld(item.id)}
                        aria-pressed={active}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                          active
                            ? 'border-primary/55 bg-primary/10'
                            : 'border-line bg-surface-2/40 hover:border-primary/40'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {item.title}
                            {item.source === 'ai' ? ' · AI' : ''}
                          </span>
                          <span className="block truncate text-xs text-muted">{item.subtitle}</span>
                        </span>
                        {active ? (
                          <Check className="h-4 w-4 shrink-0 text-primary-soft" aria-hidden="true" />
                        ) : (
                          <span className="shrink-0 text-[11px] font-semibold text-muted">Enter</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5">
              <p className="label-caps">Controls</p>
              <dl className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
                {CONTROLS.map(([keys, action]) => (
                  <div key={keys} className="flex items-start gap-2 text-xs">
                    <dt className="shrink-0 rounded border border-line bg-bg/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink">
                      {keys}
                    </dt>
                    <dd className="text-muted">{action}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
