'use client';

import { useMemo } from 'react';
import { CheckCircle2, Clock, Lock, Play, type LucideIcon } from 'lucide-react';
import {
  SKILL_MAP,
  cn,
  computeSkillMastery,
  formatMinutes,
  type RoadmapPlan,
  type RoadmapSkillStatus,
} from '@skillverse/shared';
import { Progress } from '@/components/ui/progress';
import { NODE_HEIGHT, NODE_WIDTH, layoutRoadmap } from './layout';

const STATUS_META: Record<
  RoadmapSkillStatus,
  { icon: LucideIcon; label: string; iconColor: string; node: string; edge: string }
> = {
  known: {
    icon: CheckCircle2,
    label: 'Known',
    iconColor: 'text-success',
    node: 'border-success/45 bg-success/[0.07] hover:border-success/80',
    edge: '#37D67A',
  },
  available: {
    icon: Play,
    label: 'Next up',
    iconColor: 'text-primary-soft',
    node: 'border-primary/60 bg-primary/10 hover:border-primary shadow-glow',
    edge: '#7057FF',
  },
  locked: {
    icon: Lock,
    label: 'Locked',
    iconColor: 'text-muted',
    node: 'border-line bg-surface-2/50 opacity-85 hover:opacity-100 hover:border-line',
    edge: '#2B3355',
  },
};

export function RoadmapGraph({
  plan,
  completedMissionIds,
  selectedSkillId,
  onSelect,
}: {
  plan: RoadmapPlan;
  completedMissionIds: string[];
  selectedSkillId: string | null;
  onSelect: (skillId: string) => void;
}) {
  const layout = useMemo(() => layoutRoadmap(plan.skills), [plan.skills]);
  const nodeMap = useMemo(
    () => new Map(layout.nodes.map((node) => [node.skillId, node])),
    [layout.nodes],
  );
  const statusMap = useMemo(
    () => new Map(plan.skills.map((entry) => [entry.skillId, entry.status])),
    [plan.skills],
  );

  return (
    <div className="overflow-x-auto pb-2">
      <div
        className="relative"
        style={{ width: layout.width, height: layout.height, minWidth: '100%' }}
      >
        <div
          className="bg-grid-voxel pointer-events-none absolute inset-0 opacity-30"
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute inset-0"
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
        >
          {layout.edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;
            const x1 = from.x + NODE_WIDTH;
            const y1 = from.y + NODE_HEIGHT / 2;
            const x2 = to.x;
            const y2 = to.y + NODE_HEIGHT / 2;
            const bend = Math.max(36, (x2 - x1) * 0.45);
            const targetStatus = statusMap.get(edge.to) ?? 'locked';
            return (
              <path
                key={`${edge.from}->${edge.to}`}
                d={`M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={STATUS_META[targetStatus].edge}
                strokeWidth={2}
                strokeOpacity={targetStatus === 'locked' ? 0.8 : 0.65}
                strokeDasharray={targetStatus === 'locked' ? '5 6' : undefined}
              />
            );
          })}
        </svg>

        {layout.nodes.map((node) => {
          const entry = plan.skills.find((item) => item.skillId === node.skillId);
          const skill = SKILL_MAP[node.skillId];
          if (!entry || !skill) return null;
          const meta = STATUS_META[entry.status];
          const Icon = meta.icon;
          const mastery = computeSkillMastery(skill.id, completedMissionIds);
          const selected = selectedSkillId === skill.id;

          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => onSelect(skill.id)}
              aria-pressed={selected}
              aria-label={`${skill.name}: ${meta.label}. Open details.`}
              className={cn(
                'absolute flex flex-col justify-between rounded-2xl border p-3.5 text-left transition duration-200',
                meta.node,
                selected && 'ring-secondary ring-offset-bg ring-2 ring-offset-2',
              )}
              style={{ left: node.x, top: node.y, width: NODE_WIDTH, height: NODE_HEIGHT }}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-ink line-clamp-2 text-sm font-bold leading-snug">
                  {skill.name}
                </span>
                <Icon
                  className={cn('mt-0.5 h-4 w-4 shrink-0', meta.iconColor)}
                  aria-hidden="true"
                />
              </div>

              <div>
                <div className="text-muted flex items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatMinutes(skill.estimatedHours * 60)}
                  </span>
                  <span className="capitalize">· {skill.difficulty}</span>
                </div>
                {mastery.total > 0 ? (
                  <Progress
                    className="mt-2 h-1.5"
                    value={mastery.percent}
                    tone={mastery.percent === 100 ? 'success' : 'primary'}
                    label={`${skill.name} progress`}
                  />
                ) : (
                  <p className="text-muted mt-1.5 text-[11px] font-medium">{meta.label}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
