import type { RoadmapSkillEntry } from '@skillverse/shared';
import { SKILL_MAP } from '@skillverse/shared';

export const NODE_WIDTH = 196;
export const NODE_HEIGHT = 98;
export const COL_GAP = 76;
export const ROW_GAP = 26;
export const PAD_X = 28;
export const PAD_Y = 28;

export interface PositionedNode {
  skillId: string;
  x: number;
  y: number;
  layer: number;
  row: number;
}

export interface RoadmapEdge {
  from: string;
  to: string;
}

export interface RoadmapLayout {
  nodes: PositionedNode[];
  edges: RoadmapEdge[];
  width: number;
  height: number;
}

/**
 * Layer-based DAG layout: a skill sits one column right of its deepest
 * prerequisite in the plan. Deterministic, so the graph is stable.
 */
export function layoutRoadmap(skills: RoadmapSkillEntry[]): RoadmapLayout {
  const inPlan = new Set(skills.map((entry) => entry.skillId));
  const layerOf = new Map<string, number>();

  const computeLayer = (skillId: string, stack: Set<string>): number => {
    const cached = layerOf.get(skillId);
    if (cached !== undefined) return cached;
    if (stack.has(skillId)) return 0;

    stack.add(skillId);
    const skill = SKILL_MAP[skillId];
    const prereqLayers = (skill?.prerequisites ?? [])
      .filter((id) => inPlan.has(id) && id !== skillId)
      .map((id) => computeLayer(id, stack));
    const layer = prereqLayers.length > 0 ? Math.max(...prereqLayers) + 1 : 0;
    stack.delete(skillId);
    layerOf.set(skillId, layer);
    return layer;
  };

  for (const entry of skills) computeLayer(entry.skillId, new Set());

  const layers = new Map<number, string[]>();
  for (const entry of skills) {
    const layer = layerOf.get(entry.skillId) ?? 0;
    const list = layers.get(layer) ?? [];
    list.push(entry.skillId);
    layers.set(layer, list);
  }

  const maxLayer = layers.size > 0 ? Math.max(...Array.from(layers.keys())) : 0;
  const maxRows =
    layers.size > 0 ? Math.max(...Array.from(layers.values()).map((l) => l.length)) : 1;
  const height = PAD_Y * 2 + maxRows * NODE_HEIGHT + (maxRows - 1) * ROW_GAP;

  const nodes: PositionedNode[] = [];
  const sortedLayers = Array.from(layers.entries()).sort(([a], [b]) => a - b);
  for (const [layer, ids] of sortedLayers) {
    const columnHeight = ids.length * NODE_HEIGHT + (ids.length - 1) * ROW_GAP;
    const offsetY = (height - columnHeight) / 2;
    ids.forEach((skillId, row) => {
      nodes.push({
        skillId,
        layer,
        row,
        x: PAD_X + layer * (NODE_WIDTH + COL_GAP),
        y: offsetY + row * (NODE_HEIGHT + ROW_GAP),
      });
    });
  }

  const width = PAD_X * 2 + (maxLayer + 1) * NODE_WIDTH + maxLayer * COL_GAP;

  const edges: RoadmapEdge[] = [];
  for (const entry of skills) {
    const skill = SKILL_MAP[entry.skillId];
    if (!skill) continue;
    for (const prereq of skill.prerequisites) {
      if (inPlan.has(prereq) && prereq !== entry.skillId) {
        edges.push({ from: prereq, to: entry.skillId });
      }
    }
  }

  return { nodes, edges, width, height };
}
