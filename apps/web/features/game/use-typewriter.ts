'use client';

import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

/** Reveal text character by character. Reduced motion shows the full text at once. */
export function useTypewriter(
  text: string,
  resetKey: string | null,
  charsPerTick = 2,
  intervalMs = 16,
): { shown: string; done: boolean } {
  const reduceMotion = usePrefersReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setCount(text.length);
      return;
    }
    setCount(0);
    if (!text) return;

    const timer = window.setInterval(() => {
      setCount((current) => {
        const next = Math.min(text.length, current + charsPerTick);
        if (next >= text.length) window.clearInterval(timer);
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [text, resetKey, reduceMotion, charsPerTick, intervalMs]);

  return {
    shown: reduceMotion ? text : text.slice(0, count),
    done: reduceMotion || count >= text.length,
  };
}
