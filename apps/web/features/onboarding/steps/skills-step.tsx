'use client';

import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { CAREER_MAP, SKILLS, cn, type SkillDefinition } from '@skillverse/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SKILL_LEVELS, type SkillLevelValue, type StepProps } from '../types';

function matchesQuery(skill: SkillDefinition, query: string): boolean {
  if (!query) return true;
  const haystack = [
    skill.name,
    skill.description,
    skill.category,
    skill.language ?? '',
    skill.difficulty,
    ...skill.objectives,
  ]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function SkillsStep({ draft, update }: StepProps) {
  const [query, setQuery] = useState('');
  const selectedIds = Object.keys(draft.skills);

  const filtered = useMemo(() => SKILLS.filter((skill) => matchesQuery(skill, query)), [query]);
  const selectedSkills = useMemo(
    () => SKILLS.filter((skill) => selectedIds.includes(skill.id)),
    [selectedIds],
  );

  const setLevel = (skillId: string, level: SkillLevelValue) => {
    update({ skills: { ...draft.skills, [skillId]: level } });
  };

  const toggleSkill = (skillId: string) => {
    const next = { ...draft.skills };
    if (next[skillId]) delete next[skillId];
    else next[skillId] = 'beginner';
    update({ skills: next });
  };

  const clearAll = () => update({ skills: {} });

  return (
    <div className="space-y-5">
      <div className="border-line bg-surface/60 rounded-2xl border p-4">
        <p className="text-muted text-sm leading-relaxed">
          Pick the skills you already have and rate each one. Leave everything unselected if you are
          starting fresh. The AI uses this to skip what you know.
        </p>
      </div>

      <div className="relative">
        <Search
          className="text-muted pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search skills and languages: python, loops, sql, data..."
          className="pl-10 pr-10"
          aria-label="Search skills"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-muted hover:text-ink absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {selectedSkills.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-muted text-xs font-semibold uppercase tracking-wider">
              Selected ({selectedSkills.length})
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="text-muted hover:text-danger text-xs font-medium transition"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map((skill) => (
              <span
                key={skill.id}
                className="border-primary/40 bg-primary/10 text-ink inline-flex items-center gap-2 rounded-full border py-1 pl-3 pr-1 text-xs font-medium"
              >
                {skill.name}
                <span className="bg-bg/50 text-secondary rounded-full px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
                  {draft.skills[skill.id]}
                </span>
                <button
                  type="button"
                  onClick={() => toggleSkill(skill.id)}
                  className="text-muted hover:text-danger rounded-full p-1 transition"
                  aria-label={`Remove ${skill.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
        {filtered.map((skill) => {
          const selected = Boolean(draft.skills[skill.id]);
          return (
            <div
              key={skill.id}
              className={cn(
                'rounded-2xl border p-3.5 transition',
                selected
                  ? 'border-primary bg-primary/10'
                  : 'border-line bg-surface/70 hover:border-primary/40',
              )}
            >
              <button
                type="button"
                onClick={() => toggleSkill(skill.id)}
                aria-pressed={selected}
                className="flex w-full items-start justify-between gap-3 text-left"
              >
                <span className="min-w-0">
                  <span className="text-ink block text-sm font-semibold">{skill.name}</span>
                  <span className="text-muted mt-0.5 block text-xs leading-relaxed">
                    {skill.description}
                  </span>
                </span>
                {selected ? (
                  <Check className="text-primary-soft mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="text-muted mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              {selected ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {SKILL_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setLevel(skill.id, level)}
                      aria-pressed={draft.skills[skill.id] === level}
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize transition',
                        draft.skills[skill.id] === level
                          ? 'border-secondary bg-secondary/15 text-secondary'
                          : 'border-line text-muted hover:text-ink',
                      )}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
        {filtered.length === 0 ? (
          <div className="border-line col-span-full flex flex-col items-center gap-2 rounded-2xl border border-dashed p-6 text-center">
            <p className="text-muted text-sm">No skill matches “{query}”.</p>
            <Button variant="outline" size="sm" onClick={() => setQuery('')}>
              Clear search
            </Button>
          </div>
        ) : null}
      </div>

      {draft.careerGoalId && CAREER_MAP[draft.careerGoalId] ? (
        <p className="text-muted text-xs">
          Tip: skills required for {CAREER_MAP[draft.careerGoalId]?.title} are included in your
          roadmap even if you skip them here.
        </p>
      ) : null}
    </div>
  );
}
