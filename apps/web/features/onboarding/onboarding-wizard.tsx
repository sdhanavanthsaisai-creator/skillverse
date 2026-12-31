'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { cn } from '@skillverse/shared';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { syncProfileToSupabase } from '@/services/player.service';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';
import { AcademicsStep } from './steps/academics-step';
import { CareerStep } from './steps/career-step';
import { PersonalStep } from './steps/personal-step';
import { PreferencesStep } from './steps/preferences-step';
import { SalaryStep } from './steps/salary-step';
import { SkillsStep } from './steps/skills-step';
import {
  DEFAULT_DRAFT,
  ONBOARDING_STEPS,
  draftFromProfile,
  draftToProfile,
  validateStep,
  type OnboardingDraft,
} from './types';

const STEP_COMPONENTS = [
  PersonalStep,
  AcademicsStep,
  SkillsStep,
  CareerStep,
  SalaryStep,
  PreferencesStep,
];

export function OnboardingWizard() {
  const router = useRouter();
  const hydrated = useUiStore((state) => state.hydrated);
  const pushToast = useUiStore((state) => state.pushToast);
  const profile = usePlayerStore((state) => state.profile);
  const completeOnboarding = usePlayerStore((state) => state.completeOnboarding);

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OnboardingDraft>(DEFAULT_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const initialized = useRef(false);

  // Returning students edit the profile they saved earlier.
  useEffect(() => {
    if (hydrated && profile && !initialized.current) {
      setDraft(draftFromProfile(profile));
      initialized.current = true;
    }
  }, [hydrated, profile]);

  const update = (patch: Partial<OnboardingDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setError(null);
  };

  const finish = () => {
    setSubmitting(true);
    const nextProfile = draftToProfile(draft);
    completeOnboarding(nextProfile);
    // Best-effort account sync. Local progress is the source of truth for guests.
    void syncProfileToSupabase(nextProfile);
    pushToast({
      tone: 'success',
      title: 'Profile ready',
      description: 'Your player hub is now personal.',
    });
    router.push('/dashboard');
  };

  const goNext = () => {
    if (submitting) return;
    const problem = validateStep(step, draft);
    if (problem) {
      setError(problem);
      return;
    }
    if (step < ONBOARDING_STEPS.length - 1) {
      setError(null);
      setStep((value) => value + 1);
      return;
    }
    finish();
  };

  const goBack = () => {
    if (step === 0 || submitting) return;
    setError(null);
    setStep((value) => value - 1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goNext();
  };

  const StepComponent = STEP_COMPONENTS[step] ?? PersonalStep;
  const stepInfo = ONBOARDING_STEPS[step] ?? ONBOARDING_STEPS[0];
  const isLastStep = step === ONBOARDING_STEPS.length - 1;
  const progress = ((step + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <div className="panel overflow-hidden">
      <div className="border-line/70 bg-surface-2/40 border-b px-5 pb-5 pt-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="label-caps text-secondary">
              Step {step + 1} of {ONBOARDING_STEPS.length}
            </p>
            <h1 className="text-ink mt-1 text-xl font-bold tracking-tight sm:text-2xl">
              {stepInfo.label} details
            </h1>
          </div>
          <span className="border-primary/35 bg-primary/10 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium text-[#C4BBFF]">
            <Sparkles className="text-secondary h-3.5 w-3.5" aria-hidden="true" />
            Builds your AI roadmap
          </span>
        </div>

        <Progress className="mt-4" value={progress} label="Onboarding progress" />

        <ol
          className="mt-4 hidden items-center justify-between gap-1 sm:flex"
          aria-label="Onboarding steps"
        >
          {ONBOARDING_STEPS.map((item, index) => {
            const done = index < step;
            const current = index === step;
            return (
              <li key={item.id} className="flex items-center gap-2">
                <span
                  className={cn(
                    'grid h-6 w-6 place-items-center rounded-full border text-[11px] font-bold',
                    done
                      ? 'border-secondary/60 bg-secondary/15 text-secondary'
                      : current
                        ? 'border-primary bg-primary text-white'
                        : 'border-line bg-bg/50 text-muted',
                  )}
                  aria-hidden="true"
                >
                  {done ? <Check className="h-3 w-3" /> : index + 1}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium',
                    current ? 'text-ink' : done ? 'text-secondary' : 'text-muted',
                  )}
                >
                  {item.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="px-5 py-6 sm:px-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <StepComponent draft={draft} update={update} />
            </motion.div>
          </AnimatePresence>

          {error ? (
            <p
              role="alert"
              className="border-danger/40 bg-danger/10 text-danger mt-5 rounded-xl border px-3.5 py-3 text-sm font-medium"
            >
              {error}
            </p>
          ) : null}
        </div>

        <div className="border-line/70 bg-surface-2/30 flex items-center justify-between gap-3 border-t px-5 py-4 sm:px-7">
          <Button variant="ghost" onClick={goBack} disabled={step === 0 || submitting}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>

          <div className="flex items-center gap-2">
            {step === ONBOARDING_STEPS.length - 2 ? (
              <Button variant="outline" onClick={() => setStep(ONBOARDING_STEPS.length - 1)}>
                Skip
              </Button>
            ) : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <Spinner />
              ) : isLastStep ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              )}
              {isLastStep ? 'Finish onboarding' : 'Continue'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
