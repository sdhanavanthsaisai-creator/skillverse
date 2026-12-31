import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  daysBetweenDayKeys,
  isProfileComplete,
  toDayKey,
  type RoadmapPlan,
  type StudentProfile,
} from '@skillverse/shared';
import { evaluateAchievements, type AchievementInput } from '@/lib/achievements';
import { useUiStore } from './ui-store';

export interface CompletedMission {
  missionId: string;
  worldId: string;
  title: string;
  xpEarned: number;
  skillIds: string[];
  completedAt: string;
}

export interface LearningEvent {
  id: string;
  type: 'mission' | 'chat' | 'world' | 'onboarding' | 'roadmap';
  title: string;
  at: string;
  xp?: number;
}

export interface MissionCompletionInput {
  missionId: string;
  worldId: string;
  title: string;
  xpReward: number;
  skillIds: string[];
}

interface PlayerData {
  profile: StudentProfile | null;
  xp: number;
  streak: number;
  lastActiveDay: string | null;
  completedMissions: CompletedMission[];
  acceptedMissionIds: string[];
  skillsDemonstrated: string[];
  achievements: string[];
  visitedWorlds: string[];
  chatsCount: number;
  history: LearningEvent[];
  roadmap: RoadmapPlan | null;
}

const initialData: PlayerData = {
  profile: null,
  xp: 0,
  streak: 0,
  lastActiveDay: null,
  completedMissions: [],
  acceptedMissionIds: [],
  skillsDemonstrated: [],
  achievements: [],
  visitedWorlds: [],
  chatsCount: 0,
  history: [],
  roadmap: null,
};

interface PlayerStore extends PlayerData {
  completeOnboarding: (profile: StudentProfile) => void;
  setRoadmap: (roadmap: RoadmapPlan) => void;
  acceptMission: (missionId: string) => void;
  /** Returns the earned XP and new achievements, or null when the mission was already completed. */
  completeMission: (input: MissionCompletionInput) => {
    xpEarned: number;
    newAchievements: string[];
  } | null;
  recordWorldVisit: (worldId: string, title: string) => void;
  recordChat: () => void;
  resetProgress: () => void;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function achievementInput(data: PlayerData): AchievementInput {
  return {
    profileComplete: isProfileComplete(data.profile),
    completedMissionCount: data.completedMissions.length,
    skillsDemonstratedCount: data.skillsDemonstrated.length,
    xp: data.xp,
    streak: data.streak,
    visitedWorldCount: data.visitedWorlds.length,
  };
}

/** Streak update for any learning activity that happens today. */
function withActivity(data: PlayerData): Pick<PlayerData, 'streak' | 'lastActiveDay'> {
  const today = toDayKey();
  if (data.lastActiveDay === today) {
    return { streak: Math.max(1, data.streak), lastActiveDay: today };
  }
  if (data.lastActiveDay && daysBetweenDayKeys(data.lastActiveDay, today) === 1) {
    return { streak: data.streak + 1, lastActiveDay: today };
  }
  return { streak: 1, lastActiveDay: today };
}

function announceAchievements(newAchievements: string[]) {
  if (newAchievements.length === 0) return;
  const pushToast = useUiStore.getState().pushToast;
  for (const id of newAchievements) {
    pushToast({
      tone: 'achievement',
      title: 'Achievement unlocked',
      description: id
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' '),
    });
  }
}

function historyWith(data: PlayerData, event: Omit<LearningEvent, 'id' | 'at'>): LearningEvent[] {
  const entry: LearningEvent = { ...event, id: makeId(), at: new Date().toISOString() };
  return [entry, ...data.history].slice(0, 80);
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...initialData,

      completeOnboarding: (profile) => {
        const current = get();
        const nextProfile: StudentProfile = {
          ...profile,
          onboardingCompleted: true,
          updatedAt: new Date().toISOString(),
        };
        const next: PlayerData = {
          ...current,
          profile: nextProfile,
          history: historyWith(current, { type: 'onboarding', title: 'Completed onboarding' }),
        };
        const newAchievements = evaluateAchievements(achievementInput(next)).filter(
          (id) => !current.achievements.includes(id),
        );
        set({ ...next, achievements: [...current.achievements, ...newAchievements] });
        announceAchievements(newAchievements);
      },

      setRoadmap: (roadmap) => set({ roadmap }),

      acceptMission: (missionId) =>
        set((state) =>
          state.acceptedMissionIds.includes(missionId)
            ? state
            : { acceptedMissionIds: [...state.acceptedMissionIds, missionId] },
        ),

      completeMission: (input) => {
        const current = get();
        if (current.completedMissions.some((item) => item.missionId === input.missionId)) {
          return null;
        }
        const activity = withActivity(current);
        const completed: CompletedMission = {
          missionId: input.missionId,
          worldId: input.worldId,
          title: input.title,
          xpEarned: input.xpReward,
          skillIds: input.skillIds,
          completedAt: new Date().toISOString(),
        };
        const next: PlayerData = {
          ...current,
          ...activity,
          xp: current.xp + input.xpReward,
          completedMissions: [completed, ...current.completedMissions],
          skillsDemonstrated: Array.from(
            new Set([...current.skillsDemonstrated, ...input.skillIds]),
          ),
          history: historyWith(current, {
            type: 'mission',
            title: `Completed "${input.title}"`,
            xp: input.xpReward,
          }),
        };
        const newAchievements = evaluateAchievements(achievementInput(next)).filter(
          (id) => !current.achievements.includes(id),
        );
        set({ ...next, achievements: [...current.achievements, ...newAchievements] });
        announceAchievements(newAchievements);
        return { xpEarned: input.xpReward, newAchievements };
      },

      recordWorldVisit: (worldId, title) => {
        const current = get();
        if (current.visitedWorlds.includes(worldId)) return;
        const activity = withActivity(current);
        const next: PlayerData = {
          ...current,
          ...activity,
          visitedWorlds: [...current.visitedWorlds, worldId],
          history: historyWith(current, { type: 'world', title: `Entered ${title}` }),
        };
        const newAchievements = evaluateAchievements(achievementInput(next)).filter(
          (id) => !current.achievements.includes(id),
        );
        set({ ...next, achievements: [...current.achievements, ...newAchievements] });
        announceAchievements(newAchievements);
      },

      recordChat: () => set((state) => ({ chatsCount: state.chatsCount + 1 })),

      resetProgress: () => set({ ...initialData }),
    }),
    {
      name: 'skillverse-player-v1',
      version: 1,
      skipHydration: true,
      partialize: (state) => ({
        profile: state.profile,
        xp: state.xp,
        streak: state.streak,
        lastActiveDay: state.lastActiveDay,
        completedMissions: state.completedMissions,
        acceptedMissionIds: state.acceptedMissionIds,
        skillsDemonstrated: state.skillsDemonstrated,
        achievements: state.achievements,
        visitedWorlds: state.visitedWorlds,
        chatsCount: state.chatsCount,
        history: state.history,
        roadmap: state.roadmap,
      }),
    },
  ),
);
