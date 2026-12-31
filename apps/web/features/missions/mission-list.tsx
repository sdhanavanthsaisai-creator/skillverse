'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Gamepad2,
  Play,
  Sparkles,
  Trophy,
  Wand2,
} from 'lucide-react';
import { SKILL_MAP, formatMinutes } from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/misc';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { listWorlds } from '@/lib/worlds';
import { generateWorld } from '@/services/game.service';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';

const FORGE_EXAMPLES = [
  'A lava cavern where loops power a stone bridge',
  'A space station that teaches arrays and filtering',
  'A pirate harbor where hash maps find lost treasure',
];

/** World overview and mission browser, plus the AI world forge. */
export function MissionList() {
  const router = useRouter();
  const customWorld = useGameStore((state) => state.customWorld);
  const setCustomWorld = useGameStore((state) => state.setCustomWorld);
  const setActiveWorld = useGameStore((state) => state.setActiveWorld);
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const pushToast = useUiStore((state) => state.pushToast);

  const [prompt, setPrompt] = useState('');
  const [forging, setForging] = useState(false);
  const [forgeError, setForgeError] = useState<string | null>(null);

  const worlds = listWorlds(customWorld);
  const completedIds = completedMissions.map((item) => item.missionId);

  const enterWorld = (worldId: string) => {
    setActiveWorld(worldId);
    router.push(`/world?world=${encodeURIComponent(worldId)}`);
  };

  const handleForge = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (forging) return;
    const text = prompt.trim();
    if (text.length < 8) {
      setForgeError('Describe the world in at least 8 characters.');
      return;
    }
    setForgeError(null);
    setForging(true);
    try {
      const world = await generateWorld(text);
      setCustomWorld(world);
      setActiveWorld(world.id);
      pushToast({
        tone: 'success',
        title: 'World forged!',
        description: `${world.title} is ready. ${world.missions.length} mission${world.missions.length === 1 ? '' : 's'} generated.`,
      });
      router.push(`/world?world=${encodeURIComponent(world.id)}`);
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : 'Could not generate a world. Try again.';
      setForgeError(message);
      pushToast({ tone: 'error', title: 'World generation failed', description: message });
    } finally {
      setForging(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Missions"
        title="Worlds and coding missions."
        description="Every mission is a real coding challenge with test cases. Enter a world to play in 3D, or open a mission directly from here."
      />

      {/* AI World Forge */}
      <Card className="border-primary/35 bg-primary/[0.05]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <CardLabel className="flex items-center gap-1.5 text-[#C4BBFF]">
              <Sparkles className="text-secondary h-3.5 w-3.5" aria-hidden="true" />
              AI World Forge
            </CardLabel>
            <CardTitle className="mt-1.5 text-xl">
              Describe a world. Get playable missions.
            </CardTitle>
            <p className="text-muted mt-2 text-sm leading-relaxed">
              The backend asks Gemini for a structured world spec, validates it, then the 3D engine
              renders it. AI output is data: it is never executed as code.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FORGE_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setPrompt(example)}
                  disabled={forging}
                  className="border-line bg-bg/50 text-muted hover:border-primary/45 hover:text-ink rounded-full border px-3 py-1.5 text-[11px] font-medium transition disabled:opacity-50"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleForge} className="w-full space-y-3 lg:max-w-md">
            <label htmlFor="forge-prompt" className="sr-only">
              Describe your world
            </label>
            <textarea
              id="forge-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={3}
              maxLength={500}
              disabled={forging}
              placeholder="A crystal desert where students learn functions to open ruins..."
              className="border-line bg-bg/70 text-ink placeholder:text-muted/60 focus:border-primary/70 focus:ring-primary/25 w-full resize-none rounded-xl border px-3.5 py-3 text-sm transition focus:outline-none focus:ring-2 disabled:opacity-60"
            />
            {forgeError ? (
              <p
                role="alert"
                className="border-danger/40 bg-danger/10 text-danger flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {forgeError}
              </p>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted text-[11px]">Needs GEMINI_API_KEY on the server.</span>
              <Button type="submit" disabled={forging || prompt.trim().length < 8}>
                {forging ? <Spinner /> : <Wand2 className="h-4 w-4" aria-hidden="true" />}
                {forging ? 'Forging world...' : 'Generate world with AI'}
              </Button>
            </div>
          </form>
        </div>
      </Card>

      {/* Worlds */}
      <div className="space-y-4">
        {worlds.map((world) => {
          const doneCount = world.missions.filter((mission) =>
            completedIds.includes(mission.id),
          ).length;
          const percent = world.missions.length
            ? Math.round((doneCount / world.missions.length) * 100)
            : 0;
          return (
            <Card key={world.id} className="p-0">
              <div className="border-line/70 flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardLabel>{world.subtitle}</CardLabel>
                    <Badge tone={world.source === 'ai' ? 'secondary' : 'neutral'}>
                      {world.source === 'ai' ? 'AI generated' : 'Built-in world'}
                    </Badge>
                  </div>
                  <CardTitle className="mt-1.5 text-xl">{world.title}</CardTitle>
                  <p className="text-muted mt-2 max-w-2xl text-sm leading-relaxed">
                    {world.description}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress
                      className="max-w-[220px]"
                      value={percent}
                      tone={percent === 100 ? 'success' : 'secondary'}
                      label={`${world.title} mission progress`}
                    />
                    <span className="text-muted shrink-0 text-xs font-medium">
                      {doneCount}/{world.missions.length} missions
                    </span>
                  </div>
                </div>
                <Button onClick={() => enterWorld(world.id)} className="shrink-0">
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  {doneCount === world.missions.length ? 'Replay world' : 'Enter world'}
                </Button>
              </div>

              <ul className="divide-line/60 divide-y">
                {world.missions.map((mission) => {
                  const done = completedIds.includes(mission.id);
                  return (
                    <li
                      key={mission.id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-ink text-sm font-bold">{mission.title}</p>
                          {done ? (
                            <Badge tone="success">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Completed
                            </Badge>
                          ) : (
                            <Badge tone="primary">Open</Badge>
                          )}
                        </div>
                        <p className="text-muted mt-1 text-xs leading-relaxed">{mission.summary}</p>
                        <div className="text-muted mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                          <span className="capitalize">{mission.difficulty}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatMinutes(mission.estimatedMinutes)}
                          </span>
                          <span className="text-secondary inline-flex items-center gap-1 font-semibold">
                            <Trophy className="h-3 w-3" aria-hidden="true" />+{mission.xpReward} XP
                          </span>
                          <span>
                            {mission.skillIds
                              .map((skillId) => SKILL_MAP[skillId]?.name ?? skillId)
                              .join(', ')}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant={done ? 'outline' : 'primary'}
                        size="sm"
                        onClick={() => router.push(`/missions/${mission.id}?world=${world.id}`)}
                        className="shrink-0"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        {done ? 'Review mission' : 'Start mission'}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
