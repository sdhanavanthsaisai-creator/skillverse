'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';

const NAV_LINKS = [
  { label: 'Home', href: '/#top' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Explore skills', href: '/#skills' },
  { label: 'About', href: '/#about' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-line/60 bg-bg/80 sticky top-0 z-50 border-b backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted hover:bg-surface-2/70 hover:text-ink rounded-lg px-3.5 py-2 text-sm font-medium transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ButtonLink href="/login" variant="ghost">
            Sign in
          </ButtonLink>
          <ButtonLink href="/signup" variant="primary">
            Get Started
          </ButtonLink>
        </div>

        <button
          type="button"
          className="border-line bg-surface/70 text-ink hover:border-primary/50 grid h-10 w-10 place-items-center rounded-xl border transition lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="border-line/60 bg-bg/95 overflow-hidden border-t lg:hidden"
          >
            <nav
              className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="text-ink hover:bg-surface-2 rounded-xl px-3 py-3 text-sm font-medium transition"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <ButtonLink href="/login" variant="outline" onClick={() => setOpen(false)}>
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup" onClick={() => setOpen(false)}>
                  Get Started
                </ButtonLink>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
