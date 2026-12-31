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
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface-2/80">
        <Icon className={cn('h-5 w-5', accent)} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="label-caps">{label}</p>
        <p className="mt-1 truncate text-2xl font-bold tracking-tight text-ink">{value}</p>
        {hint ? <p className="mt-0.5 truncate text-xs text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}
