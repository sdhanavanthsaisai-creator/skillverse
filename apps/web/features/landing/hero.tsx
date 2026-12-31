'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Boxes, Gamepad2, Sparkles } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

const HeroScene = dynamic(() => import('./hero-scene'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_50%_45%,rgba(112,87,255,0.38),transparent_62%)]" />
  ),
});

const AI_STATUS = [
  'Analyzing your career goal',
  'Mapping missing skills',
  'Generating your missions',
];

const FLOATING_CARDS = [
  {
    key: 'python',
    name: 'Python',
    detail: 'Foundations · 12h',
    color: '#FFD43B',
    className: 'left-3 top-6 sm:left-5 sm:top-8',
    delay: 0,
    hiddenOnMobile: true,
  },
  {
    key: 'javascript',
    name: 'JavaScript',
    detail: 'Playable missions live',
    color: '#F7DF1E',
    className: 'right-3 top-20 sm:right-5 sm:top-24',
    delay: 0.6,
    hiddenOnMobile: false,
  },
  {
    key: 'dsa',
    name: 'DSA',
    detail: 'Hash Maps · +200 XP',
    color: '#7057FF',
    className: 'bottom-24 right-3 sm:bottom-28 sm:right-6',
    delay: 1.1,
    hiddenOnMobile: true,
  },
];

export function Hero() {
  const reduceMotion = usePrefersReducedMotion();
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setStatusIndex((index) => (index + 1) % AI_STATUS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="bg-grid-voxel pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="border-primary/35 bg-primary/10 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold text-[#C4BBFF]"
          >
            <Sparkles className="text-secondary h-3.5 w-3.5" aria-hidden="true" />
            AI-powered learning worlds for students
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: 'easeOut' }}
            className="text-ink mt-6 text-[2.35rem] font-bold uppercase leading-[1.04] tracking-tight sm:text-5xl lg:text-[3.6rem]"
          >
            Stop watching courses.{' '}
            <span className="text-gradient-brand">Start playing your way to your career.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: 'easeOut' }}
            className="text-muted mt-6 max-w-xl text-base leading-relaxed sm:text-lg"
          >
            Your career goals become personalized learning adventures. Learn real skills through
            AI-generated interactive games.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: 'easeOut' }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <ButtonLink href="/signup" size="lg" className="group">
              Start Your Adventure
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </ButtonLink>
            <ButtonLink href="/world" size="lg" variant="outline">
              <Gamepad2 className="text-secondary h-4 w-4" aria-hidden="true" />
              Explore Worlds
            </ButtonLink>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.36 }}
            className="text-muted mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="bg-secondary h-1.5 w-1.5 rounded-full" aria-hidden="true" />
              Free to start
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="bg-primary-soft h-1.5 w-1.5 rounded-full" aria-hidden="true" />
              No credit card
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="bg-success h-1.5 w-1.5 rounded-full" aria-hidden="true" />
              JavaScript missions run right in your browser
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
          className="relative"
        >
          <div className="border-line/80 shadow-card relative h-[400px] overflow-hidden rounded-[28px] border bg-[#0B0F22] sm:h-[470px] lg:h-[540px]">
            <div
              className="bg-grid-voxel pointer-events-none absolute inset-0 opacity-50"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(112,87,255,0.26),transparent_60%)]"
              aria-hidden="true"
            />
            <div className="absolute inset-0">
              <HeroScene animated={!reduceMotion} />
            </div>

            {FLOATING_CARDS.map((card) => (
              <motion.div
                key={card.key}
                className={`pointer-events-none absolute z-10 ${card.className} ${
                  card.hiddenOnMobile ? 'hidden sm:block' : ''
                }`}
                animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: card.delay,
                }}
              >
                <div className="border-line/90 bg-surface/90 shadow-card flex items-center gap-3 rounded-2xl border px-3.5 py-2.5">
                  <span
                    className="text-bg grid h-8 w-8 place-items-center rounded-lg"
                    style={{ backgroundColor: card.color }}
                    aria-hidden="true"
                  >
                    <Boxes className="h-4 w-4" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-ink text-xs font-bold">{card.name}</span>
                    <span className="text-muted text-[11px]">{card.detail}</span>
                  </span>
                </div>
              </motion.div>
            ))}

            <div className="border-secondary/30 bg-surface/95 shadow-card absolute bottom-4 left-4 z-10 flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 sm:bottom-5 sm:left-5">
              <span className="bg-secondary/15 relative grid h-8 w-8 place-items-center rounded-xl">
                <span
                  className="animate-pulse-ring bg-secondary/30 absolute inset-0 rounded-xl"
                  aria-hidden="true"
                />
                <Sparkles className="text-secondary relative h-4 w-4" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="text-secondary text-[10px] font-semibold uppercase tracking-[0.16em]">
                  AI Guide
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={reduceMotion ? 'static' : statusIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-ink text-xs font-medium"
                  >
                    {reduceMotion ? AI_STATUS[0] : AI_STATUS[statusIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
