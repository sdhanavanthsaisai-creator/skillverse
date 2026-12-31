'use client';

import { BookOpen, Eye, Gamepad2, Hand, PlayCircle, Timer } from 'lucide-react';
import {
  cn,
  formatMinutes,
  type GamingExperience,
  type LearningPace,
  type LearningStyle,
} from '@skillverse/shared';
import { OptionCard } from '../option-card';
import type { OnboardingDraft, StepProps } from '../types';

const PACES: { value: LearningPace; label: string; hint: string }[] = [
  { value: 'relaxed', label: 'Relaxed', hint: 'A few sessions each week' },
  { value: 'steady', label: 'Steady', hint: 'A little progress every day' },
  { value: 'intense', label: 'Intense', hint: 'Daily deep-focus blocks' },
];

const STYLES: { value: LearningStyle; label: string; hint: string; icon: typeof Eye }[] = [
  { value: 'hands-on', label: 'Hands-on', hint: 'Learn by writing code', icon: Hand },
  { value: 'visual', label: 'Visual', hint: 'Diagrams and 3D worlds', icon: Eye },
  { value: 'reading', label: 'Reading', hint: 'Short written guides', icon: BookOpen },
  { value: 'video', label: 'Video', hint: 'Watch and follow along', icon: PlayCircle },
];

const GAMING_LEVELS: { value: GamingExperience; label: string; hint: string }[] = [
  { value: 'new', label: 'New to games', hint: 'Guide me step by step' },
  { value: 'some', label: 'Play sometimes', hint: 'I know WASD and a mouse' },
  { value: 'experienced', label: 'Play a lot', hint: 'Give me harder missions' },
];

export function PreferencesStep({ draft, update }: StepProps) {
  const toggleStyle = (style: LearningStyle) => {
    const exists = draft.styles.includes(style);
    const styles = exists
      ? draft.styles.filter((item) => item !== style)
      : [...draft.styles, style];
    update({ styles });
  };

  const setMinutes = (dailyMinutes: number) => update({ dailyMinutes });

  return (
    <div className="space-y-7">
      <div>
        <p className="text-ink text-sm font-medium">Learning pace</p>
        <p className="text-muted mt-1 text-xs">
          How fast do you want to move through your roadmap?
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PACES.map((pace) => (
            <OptionCard
              key={pace.value}
              selected={draft.pace === pace.value}
              onClick={() => update({ pace: pace.value })}
              className="pr-10"
            >
              <span className="text-ink block text-sm font-bold">{pace.label}</span>
              <span className="text-muted mt-0.5 block text-xs">{pace.hint}</span>
            </OptionCard>
          ))}
        </div>
      </div>

      <div>
        <p className="text-ink text-sm font-medium">How do you like to learn?</p>
        <p className="text-muted mt-1 text-xs">Pick one or more styles.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STYLES.map((style) => {
            const Icon = style.icon;
            const selected = draft.styles.includes(style.value);
            return (
              <OptionCard
                key={style.value}
                selected={selected}
                onClick={() => toggleStyle(style.value)}
                className={cn('pr-9', selected && 'shadow-none')}
              >
                <Icon
                  className={cn('h-4 w-4', selected ? 'text-secondary' : 'text-muted')}
                  aria-hidden="true"
                />
                <span className="text-ink mt-2 block text-sm font-bold">{style.label}</span>
                <span className="text-muted mt-0.5 block text-xs">{style.hint}</span>
              </OptionCard>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-ink text-sm font-medium">Daily learning time</p>
            <p className="text-muted mt-1 text-xs">Minutes per day you can realistically commit.</p>
          </div>
          <span className="border-secondary/40 bg-secondary/10 text-secondary inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            {formatMinutes(draft.dailyMinutes)} / day
          </span>
        </div>
        <label htmlFor="ob-minutes" className="sr-only">
          Daily learning minutes
        </label>
        <input
          id="ob-minutes"
          type="range"
          min={15}
          max={180}
          step={15}
          value={draft.dailyMinutes}
          onChange={(event) => setMinutes(Number(event.target.value))}
          className="accent-primary mt-4 h-2 w-full cursor-pointer"
        />
        <div className="text-muted mt-2 flex justify-between text-[11px] font-medium">
          <span>15 min</span>
          <span>1h 30m</span>
          <span>3h</span>
        </div>
      </div>

      <div>
        <p className="text-ink flex items-center gap-2 text-sm font-medium">
          <Gamepad2 className="text-primary-soft h-4 w-4" aria-hidden="true" />
          Gaming experience
        </p>
        <p className="text-muted mt-1 text-xs">This tunes mission hints and 3D controls help.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {GAMING_LEVELS.map((level) => (
            <OptionCard
              key={level.value}
              selected={draft.gamingExperience === level.value}
              onClick={() => update({ gamingExperience: level.value })}
              className="pr-10"
            >
              <span className="text-ink block text-sm font-bold">{level.label}</span>
              <span className="text-muted mt-0.5 block text-xs">{level.hint}</span>
            </OptionCard>
          ))}
        </div>
      </div>
    </div>
  );
}

export type { OnboardingDraft };
