'use client';

import { Coins } from 'lucide-react';
import { CAREER_MAP, SALARY_AMBITIONS_LPA, cn } from '@skillverse/shared';
import type { StepProps } from '../types';

export function SalaryStep({ draft, update }: StepProps) {
  const career = draft.careerGoalId ? CAREER_MAP[draft.careerGoalId] : undefined;
  const value = draft.salaryAmbitionLpa;

  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-muted">
        What salary are you aiming for? LPA means lakhs per annum. We use this to shape mission
        difficulty and career advice. It is a goal, not a promise.
      </p>

      <div className="rounded-2xl border border-line bg-surface/70 p-6 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-warning/30 bg-warning/10 text-warning">
          <Coins className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          ₹{value}
          <span className="ml-2 text-lg font-semibold text-muted">LPA</span>
        </p>
        <p className="mt-2 text-xs text-muted">
          {career
            ? `${career.title} roles in the catalog target ${career.salaryRangeLpa[0]}–${career.salaryRangeLpa[1]} LPA.`
            : 'Pick a career goal in the previous step to compare ranges.'}
        </p>

        <div className="mt-6">
          <label htmlFor="ob-salary" className="sr-only">
            Salary ambition in LPA
          </label>
          <input
            id="ob-salary"
            type="range"
            min={4}
            max={50}
            step={1}
            value={value}
            onChange={(event) => update({ salaryAmbitionLpa: Number(event.target.value) })}
            className="h-2 w-full cursor-pointer accent-primary"
          />
          <div className="mt-2 flex justify-between text-[11px] font-medium text-muted">
            <span>4 LPA</span>
            <span>50 LPA</span>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Quick picks</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SALARY_AMBITIONS_LPA.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => update({ salaryAmbitionLpa: amount })}
              aria-pressed={value === amount}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                value === amount
                  ? 'border-primary bg-primary/15 text-[#C4BBFF]'
                  : 'border-line bg-surface/70 text-muted hover:border-primary/40 hover:text-ink',
              )}
            >
              {amount} LPA
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
