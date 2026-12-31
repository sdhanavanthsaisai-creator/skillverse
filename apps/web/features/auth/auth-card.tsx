import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="panel p-6 sm:p-8">
      <h1 className="text-ink text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted mt-1.5 text-sm leading-relaxed">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function FormMessage({
  tone,
  children,
}: {
  tone: 'error' | 'success' | 'info';
  children: ReactNode;
}) {
  const styles = {
    error: 'border-danger/40 bg-danger/10 text-danger',
    success: 'border-success/40 bg-success/10 text-success',
    info: 'border-secondary/40 bg-secondary/10 text-secondary',
  } as const;
  const Icon = tone === 'error' ? AlertTriangle : CheckCircle2;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${styles[tone]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function GoogleButton({
  onClick,
  disabled,
  loading,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <Button variant="outline" className="w-full" onClick={onClick} disabled={disabled || loading}>
      {loading ? (
        <Spinner />
      ) : (
        <span
          className="grid h-5 w-5 place-items-center rounded-full bg-white text-[13px] font-black leading-none"
          style={{
            backgroundImage:
              'conic-gradient(from -45deg, #EA4335 0 25%, #FBBC05 0 50%, #34A853 0 75%, #4285F4 0)',
            color: '#15192B',
          }}
          aria-hidden="true"
        >
          <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-white text-[10px] font-black text-[#4285F4]">
            G
          </span>
        </span>
      )}
      Continue with Google
    </Button>
  );
}

export function AuthDivider() {
  return (
    <div className="text-muted flex items-center gap-3 py-4 text-[11px] font-semibold uppercase tracking-[0.18em]">
      <span className="bg-line h-px flex-1" aria-hidden="true" />
      or continue with email
      <span className="bg-line h-px flex-1" aria-hidden="true" />
    </div>
  );
}
