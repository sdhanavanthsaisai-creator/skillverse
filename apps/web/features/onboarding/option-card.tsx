'use client';

import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@skillverse/shared';

export function OptionCard({
  selected,
  onClick,
  children,
  className,
  ariaLabel,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={ariaLabel}
      className={cn(
        'relative w-full rounded-2xl border p-4 text-left transition duration-200',
        selected
          ? 'border-primary bg-primary/10 shadow-glow'
          : 'border-line bg-surface/70 hover:border-primary/45 hover:bg-surface-2/80',
        className,
      )}
    >
      {selected ? (
        <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-primary text-white">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
      ) : null}
      {children}
    </button>
  );
}
