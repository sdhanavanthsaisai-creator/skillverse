import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, Target, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { CareerAnalysis, Citation, RecommendedSkill } from '@/types/api';

const PRIORITY_TONES = {
  high: 'danger',
  medium: 'warning',
  low: 'neutral',
} as const;

export function SkillRecommendationCards({ skills }: { skills: RecommendedSkill[] }) {
  if (skills.length === 0) return null;
  return (
    <div className="mt-3">
      <p className="label-caps">Recommended skills</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {skills.map((skill) => (
          <div
            key={skill.skillId}
            className="border-primary/30 bg-primary/[0.07] rounded-xl border p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-ink text-sm font-bold">{skill.name}</p>
              <Badge tone={PRIORITY_TONES[skill.priority]}>{skill.priority}</Badge>
            </div>
            <p className="text-muted mt-1.5 text-xs leading-relaxed">{skill.reason}</p>
            <Link
              href="/roadmap"
              className="text-secondary mt-2.5 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              See on roadmap
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CareerAnalysisCard({ analysis }: { analysis: CareerAnalysis }) {
  return (
    <div className="border-secondary/30 bg-secondary/[0.06] mt-3 rounded-xl border p-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="text-secondary h-4 w-4" aria-hidden="true" />
        <p className="text-ink text-sm font-bold">Career analysis</p>
        <span className="text-secondary ml-auto text-sm font-bold">
          {analysis.readiness}% ready
        </span>
      </div>
      <Progress
        className="mt-2.5"
        value={analysis.readiness}
        tone="secondary"
        label="Career readiness"
      />
      {analysis.summary ? (
        <p className="text-muted mt-2.5 text-xs leading-relaxed">{analysis.summary}</p>
      ) : null}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {analysis.strengths.length > 0 ? (
          <div>
            <p className="label-caps text-success">Strengths</p>
            <ul className="mt-1.5 space-y-1">
              {analysis.strengths.map((item) => (
                <li key={item} className="text-ink/85 flex items-start gap-1.5 text-xs">
                  <CheckCircle2
                    className="text-success mt-0.5 h-3 w-3 shrink-0"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {analysis.gaps.length > 0 ? (
          <div>
            <p className="label-caps text-warning">Gaps</p>
            <ul className="mt-1.5 space-y-1">
              {analysis.gaps.map((item) => (
                <li key={item} className="text-ink/85 flex items-start gap-1.5 text-xs">
                  <Target className="text-warning mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {analysis.nextSteps.length > 0 ? (
        <div className="mt-3">
          <p className="label-caps">Next steps</p>
          <ol className="mt-1.5 space-y-1">
            {analysis.nextSteps.map((item, index) => (
              <li key={item} className="text-ink/85 flex items-start gap-2 text-xs">
                <span className="text-secondary font-semibold">{index + 1}.</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

export function SourceCitations({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) return null;
  return (
    <div className="mt-3">
      <p className="label-caps">Sources</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {citations.slice(0, 6).map((citation) => (
          <li key={citation.uri}>
            <a
              href={citation.uri}
              target="_blank"
              rel="noreferrer noopener"
              className="border-line bg-bg/50 text-muted hover:border-secondary/50 hover:text-ink inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
            >
              <span className="max-w-[220px] truncate">{citation.title}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
