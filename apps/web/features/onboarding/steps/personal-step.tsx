'use client';

import { AVATAR_IDS, cn, type AvatarId } from '@skillverse/shared';
import { Field, Input } from '@/components/ui/input';
import { AVATAR_STYLES } from '@/lib/avatars';
import type { StepProps } from '../types';

export function PersonalStep({ draft, update }: StepProps) {
  return (
    <div className="space-y-6">
      <Field label="Full name" htmlFor="ob-name" hint="Shown on your player card and profile.">
        <Input
          id="ob-name"
          value={draft.fullName}
          onChange={(event) => update({ fullName: event.target.value })}
          placeholder="Your full name"
          autoComplete="name"
          maxLength={60}
        />
      </Field>

      <div>
        <p className="text-sm font-medium text-ink">Choose your avatar</p>
        <p className="mt-1 text-xs text-muted">A voxel badge for your player card.</p>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {AVATAR_IDS.map((id: AvatarId) => {
            const style = AVATAR_STYLES[id];
            const selected = draft.avatarId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => update({ avatarId: id })}
                aria-pressed={selected}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-2xl border p-3 transition',
                  selected
                    ? 'border-primary bg-primary/10'
                    : 'border-line bg-surface/70 hover:border-primary/40',
                )}
              >
                <span
                  className="h-10 w-10 rounded-xl"
                  style={{ backgroundColor: style.color, boxShadow: `0 4px 0 ${style.shadow}` }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-ink">{style.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
