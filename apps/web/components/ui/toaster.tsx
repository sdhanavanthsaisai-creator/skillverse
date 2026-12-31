'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, Trophy, X } from 'lucide-react';
import { cn } from '@skillverse/shared';
import { useUiStore, type ToastTone } from '@/stores/ui-store';

const toneStyles: Record<ToastTone, string> = {
  info: 'border-secondary/40 bg-surface text-ink',
  success: 'border-success/40 bg-surface text-ink',
  error: 'border-danger/40 bg-surface text-ink',
  achievement: 'border-warning/50 bg-surface text-ink',
};

const toneIcons: Record<ToastTone, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  error: AlertTriangle,
  achievement: Trophy,
};

const iconColors: Record<ToastTone, string> = {
  info: 'text-secondary',
  success: 'text-success',
  error: 'text-danger',
  achievement: 'text-warning',
};

export function Toaster() {
  const toasts = useUiStore((state) => state.toasts);
  const dismissToast = useUiStore((state) => state.dismissToast);

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = toneIcons[toast.tone];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.97 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={cn(
                'shadow-card pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5',
                toneStyles[toast.tone],
              )}
            >
              <Icon
                className={cn('mt-0.5 h-4 w-4 shrink-0', iconColors[toast.tone])}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description ? (
                  <p className="text-muted text-xs leading-relaxed">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-muted hover:bg-surface-2 hover:text-ink rounded-md p-1 transition"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
