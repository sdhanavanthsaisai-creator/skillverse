'use client';

import { useReducedMotion } from 'framer-motion';

/** True when the user asks the operating system to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() ?? false;
}
