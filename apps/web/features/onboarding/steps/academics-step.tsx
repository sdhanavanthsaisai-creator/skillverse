'use client';

import type { AcademicYear } from '@skillverse/shared';
import { Field, Input } from '@/components/ui/input';
import { OptionCard } from '../option-card';
import type { StepProps } from '../types';

const YEARS: { value: AcademicYear; label: string; hint: string }[] = [
  { value: '1', label: '1st year', hint: 'Just getting started' },
  { value: '2', label: '2nd year', hint: 'Building foundations' },
  { value: '3', label: '3rd year', hint: 'Preparing for placements' },
  { value: '4', label: '4th year', hint: 'Heading to interviews' },
  { value: 'graduate', label: 'Graduate', hint: 'Upskilling or switching' },
];

export function AcademicsStep({ draft, update }: StepProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="College or university" htmlFor="ob-college">
          <Input
            id="ob-college"
            value={draft.college}
            onChange={(event) => update({ college: event.target.value })}
            placeholder="Your college name"
            autoComplete="organization"
            maxLength={80}
          />
        </Field>
        <Field label="Degree or branch" htmlFor="ob-degree" hint="Optional. Example: B.Tech CSE.">
          <Input
            id="ob-degree"
            value={draft.degree}
            onChange={(event) => update({ degree: event.target.value })}
            placeholder="B.Tech CSE"
            maxLength={60}
          />
        </Field>
      </div>

      <div>
        <p className="text-sm font-medium text-ink">Current academic year</p>
        <p className="mt-1 text-xs text-muted">This sets the pace of your roadmap.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {YEARS.map((year) => (
            <OptionCard
              key={year.value}
              selected={draft.academicYear === year.value}
              onClick={() => update({ academicYear: year.value })}
              className="p-4 pr-10"
            >
              <span className="block text-sm font-bold text-ink">{year.label}</span>
              <span className="mt-0.5 block text-xs text-muted">{year.hint}</span>
            </OptionCard>
          ))}
        </div>
      </div>
    </div>
  );
}
