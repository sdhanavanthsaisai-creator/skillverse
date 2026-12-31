import type { LucideIcon } from 'lucide-react';
import { cn } from '@skillverse/shared';

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = 'text-primary-soft',
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  accent?: string;
}) {
  return (
    <div className="panel panel-hover flex items-start gap-4 p-5">
      <span className="border-line bg-surface-2/80 grid h-11 w-11 shrink-0 place-items-center rounded-xl border">
        <Icon className={cn('h-5 w-5', accent)} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="label-caps">{label}</p>
        <p className="text-ink mt-1 truncate text-2xl font-bold tracking-tight">{value}</p>
        {hint ? <p className="text-muted mt-0.5 truncate text-xs">{hint}</p> : null}
      </div>
    </div>
  );
}
