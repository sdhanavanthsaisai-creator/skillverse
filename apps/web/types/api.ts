import type { RoadmapPlan } from '@skillverse/shared';
import type { WorldSpec } from '@skillverse/game-schema';

/** Shared request and response shapes for the SkillVerse HTTP API. */

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface Citation {
  title: string;
  uri: string;
}

export interface RecommendedSkill {
  skillId: string;
  name: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}

export interface CareerAnalysis {
  readiness: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  nextSteps: string[];
}

export interface ChatMeta {
  citations: Citation[];
  skills: RecommendedSkill[];
  careerAnalysis: CareerAnalysis | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  meta?: ChatMeta;
  error?: string;
  /** Assistant answer is still streaming in. */
  pending?: boolean;
}

export interface AiHintRequest {
  missionId: string;
  code: string;
  hintIndex: number;
  challenge: {
    title: string;
    objective: string;
    description: string;
    language: string;
  };
}

export interface AiHintResponse {
  hint: string;
}

export interface GenerateWorldResponse {
  world: WorldSpec;
}

export interface RoadmapResponse {
  roadmap: RoadmapPlan;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}
