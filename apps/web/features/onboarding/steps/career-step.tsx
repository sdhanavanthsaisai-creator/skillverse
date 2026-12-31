'use client';

import { CAREER_GOALS } from '@skillverse/shared';
import { careerIcon } from '@/lib/icon-map';
import { OptionCard } from '../option-card';
import type { StepProps } from '../types';

export function CareerStep({ draft, update }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="text-muted text-sm leading-relaxed">
        Which role are you working toward? You can change this later, and the AI roadmap will adapt.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {CAREER_GOALS.map((career) => {
          const Icon = careerIcon(career.icon);
          const selected = draft.careerGoalId === career.id;
          return (
            <OptionCard
              key={career.id}
              selected={selected}
              onClick={() => update({ careerGoalId: career.id })}
              className="pr-10"
            >
              <span
                className="grid h-10 w-10 place-items-center rounded-xl border"
                style={{
                  color: career.accent,
                  borderColor: `${career.accent}55`,
                  backgroundColor: `${career.accent}1A`,
                }}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="text-ink mt-3 block text-sm font-bold">{career.title}</span>
              <span className="text-muted mt-1 block text-xs leading-relaxed">
                {career.description}
              </span>
              <span className="text-muted mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium">
                <span className="text-secondary">
                  {career.salaryRangeLpa[0]}–{career.salaryRangeLpa[1]} LPA target
                </span>
                <span>{career.targetRoles.slice(0, 2).join(' · ')}</span>
              </span>
            </OptionCard>
          );
        })}
      </div>
    </div>
  );
}
