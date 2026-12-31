import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@skillverse/shared';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-10 text-center', className)}>
      <span className="border-line bg-surface-2 grid h-12 w-12 place-items-center rounded-2xl border">
        <Icon className="text-primary-soft h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="text-ink text-base font-bold">{title}</h3>
      <p className="text-muted max-w-sm text-sm leading-relaxed">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        {eyebrow ? <p className="label-caps text-secondary">{eyebrow}</p> : null}
        <h1 className="text-ink text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description ? (
          <p className="text-muted max-w-2xl text-sm leading-relaxed">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
