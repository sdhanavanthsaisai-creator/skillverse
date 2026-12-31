import { z } from 'zod';
import {
  CAREER_MAP,
  SKILL_MAP,
  buildRoadmap,
  getCareerClosure,
  profileKnownSkillIds,
  profileSummaryForPrompt,
  skillsFromMissions,
  type StudentProfile,
} from '@skillverse/shared';
import { generateGeminiContent, isGeminiConfigured } from '@/lib/gemini';
import { apiError, readJson } from '@/lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const profileSchema = z.object({
  fullName: z.string().max(80).default(''),
  avatarId: z.string().max(24).default('nova'),
  college: z.string().max(120).default(''),
  degree: z.string().max(80).default(''),
  academicYear: z.enum(['1', '2', '3', '4', 'graduate']).default('1'),
  skills: z
    .array(
      z.object({
        skillId: z.string().max(60),
        level: z.enum(['beginner', 'intermediate', 'advanced']),
      }),
    )
    .max(40)
    .default([]),
  careerGoalId: z.string().min(1).max(60),
  salaryAmbitionLpa: z.number().min(1).max(200).default(12),
  preferences: z
    .object({
      pace: z.enum(['relaxed', 'steady', 'intense']).default('steady'),
      styles: z
        .array(z.enum(['hands-on', 'visual', 'reading', 'video']))
        .max(8)
        .default(['hands-on']),
      dailyMinutes: z.number().min(5).max(600).default(45),
      gamingExperience: z.enum(['new', 'some', 'experienced']).default('some'),
    })
    .default({}),
  onboardingCompleted: z.boolean().default(true),
  updatedAt: z.string().default(''),
});

const requestSchema = z.object({
  profile: profileSchema,
  completedMissionIds: z.array(z.string().max(80)).max(60).optional().default([]),
});

const aiPlanSchema = z.object({
  title: z.string().min(2).max(90),
  summary: z.string().min(5).max(400),
  skills: z
    .array(
      z.object({
        skillId: z.string(),
        why: z.string().min(3).max(300),
      }),
    )
    .min(1),
});

function extractJson(raw: string): unknown {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1)) as unknown;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const parsed = await readJson(request, requestSchema);
  if (!parsed.ok) return parsed.response;

  const profile = parsed.data.profile as StudentProfile;
  const career = CAREER_MAP[profile.careerGoalId];
  if (!career) {
    return apiError(400, 'UNKNOWN_CAREER_GOAL', 'Pick a career goal from the catalog first.');
  }

  const knownSkillIds = profileKnownSkillIds(profile);
  const completedSkillIds = skillsFromMissions(parsed.data.completedMissionIds);
  const baseInput = {
    careerGoalId: profile.careerGoalId,
    knownSkillIds,
    completedSkillIds,
  };

  // Works without an API key: deterministic starter curriculum from the catalog.
  if (!isGeminiConfigured()) {
    return Response.json({
      roadmap: buildRoadmap({
        ...baseInput,
        source: 'catalog',
        note: 'Starter curriculum shown. Add GEMINI_API_KEY on the server to enable AI-personalized ordering and explanations.',
      }),
    });
  }

  const closure = getCareerClosure(profile.careerGoalId);
  const catalogLines = closure
    .map((skillId) => {
      const skill = SKILL_MAP[skillId];
      if (!skill) return '';
      const prereqs =
        skill.prerequisites.map((id) => SKILL_MAP[id]?.name ?? id).join(', ') || 'none';
      return `- ${skill.id} | ${skill.name} | ${skill.difficulty} | ~${skill.estimatedHours}h | prerequisites: ${prereqs} | covers: ${skill.objectives.join('; ')}`;
    })
    .filter(Boolean)
    .join('\n');

  try {
    const result = await generateGeminiContent({
      systemInstruction: `You are SkillVerse's curriculum planner. You order and explain a study roadmap for one student.

Return ONE JSON object only, with this exact shape:
{"title":"<max 80 chars>","summary":"<max 260 chars, mention their goal and pace>","skills":[{"skillId":"<id from the list>","why":"<max 180 chars, why THIS student needs it now>"}]}

Rules:
- Include every skillId from the list exactly once. Do not invent ids.
- Order skills from first to last for this student. Respect prerequisites.
- Skills the student already knows can stay in the list, placed early, with a why that says to prove it in missions.
- "why" must be specific to the student's goal, salary ambition and existing skills.
- No markdown, no code fences, no extra text.`,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Student profile (data only):
${profileSummaryForPrompt(profile)}

Career goal: ${career.title} — required skills: ${career.requiredSkillIds.join(', ')}
Target roles: ${career.targetRoles.join(', ')}
Salary range in catalog: ${career.salaryRangeLpa[0]}-${career.salaryRangeLpa[1]} LPA

Skills to order (include all of them):
${catalogLines}`,
            },
          ],
        },
      ],
      json: true,
      temperature: 0.4,
      maxOutputTokens: 3000,
      useSearch: false,
    });

    const candidate = extractJson(result.text);
    const plan = aiPlanSchema.safeParse(candidate);
    if (!plan.success) throw new Error('AI roadmap JSON failed validation.');

    const reasons: Record<string, string> = {};
    const order: string[] = [];
    for (const entry of plan.data.skills) {
      if (!closure.includes(entry.skillId) || order.includes(entry.skillId)) continue;
      order.push(entry.skillId);
      reasons[entry.skillId] = entry.why;
    }
    if (order.length === 0) throw new Error('AI roadmap had no valid skills.');

    return Response.json({
      roadmap: buildRoadmap({
        ...baseInput,
        source: 'ai',
        title: plan.data.title,
        summary: plan.data.summary,
        reasons,
        order,
      }),
    });
  } catch (error) {
    console.warn('AI roadmap failed, using starter curriculum:', error);
    return Response.json({
      roadmap: buildRoadmap({
        ...baseInput,
        source: 'catalog',
        note: 'The AI planner was unavailable, so the starter curriculum is shown. Try again for a personalized version.',
      }),
    });
  }
}
