import Link from 'next/link';
import { cn } from '@skillverse/shared';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn('group relative inline-grid h-9 w-9 shrink-0 place-items-center', className)}
    >
      <span className="bg-primary/50 absolute inset-1 -z-10 rounded-full opacity-70 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
      <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
        <polygon
          points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"
          fill="#15192B"
          stroke="#7057FF"
          strokeWidth="2"
        />
        <polygon points="20,3 35,11.5 20,20 5,11.5" fill="#7057FF" />
        <polygon points="20,20 35,11.5 35,28.5 20,37" fill="#00D6C9" />
        <polygon points="20,20 5,11.5 5,28.5 20,37" fill="#4B38C7" />
        <rect x="17" y="15" width="6" height="6" rx="1.2" fill="#F0F2FF" />
      </svg>
    </span>
  );
}

export function Logo({
  href = '/',
  className,
  showTagline = true,
}: {
  href?: string;
  className?: string;
  showTagline?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center gap-2.5', className)}
      aria-label="SkillVerse home"
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-ink text-[17px] font-bold tracking-tight">
          Skill<span className="text-primary-soft">Verse</span>
        </span>
        {showTagline ? (
          <span className="text-muted mt-1 text-[9px] font-semibold uppercase tracking-[0.24em]">
            Learn by playing
          </span>
        ) : null}
      </span>
    </Link>
  );
}
