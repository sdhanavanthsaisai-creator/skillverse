import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RunResult } from '@/services/runner.service';

interface MissionStore {
  /** Draft code per mission id, kept while the student edits. */
  drafts: Record<string, string>;
  /** Result of the most recent run or submit per mission id. */
  lastRun: Record<string, RunResult | undefined>;
  setDraft: (missionId: string, code: string) => void;
  resetDraft: (missionId: string, starterCode: string) => void;
  setLastRun: (missionId: string, result: RunResult | undefined) => void;
}

export const useMissionStore = create<MissionStore>()(
  persist(
    (set) => ({
      drafts: {},
      lastRun: {},
      setDraft: (missionId, code) =>
        set((state) => ({ drafts: { ...state.drafts, [missionId]: code } })),
      resetDraft: (missionId, starterCode) =>
        set((state) => ({ drafts: { ...state.drafts, [missionId]: starterCode } })),
      setLastRun: (missionId, result) =>
        set((state) => ({ lastRun: { ...state.lastRun, [missionId]: result } })),
    }),
    {
      name: 'skillverse-missions-v1',
      version: 1,
      skipHydration: true,
      partialize: (state) => ({ drafts: state.drafts, lastRun: state.lastRun }),
    },
  ),
);
