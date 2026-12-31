import { create } from 'zustand';
import { DEFAULT_WORLD_ID, type WorldSpec } from '@skillverse/game-schema';

export interface NearbyTarget {
  type: 'npc' | 'marker';
  id: string;
}

interface GameStore {
  activeWorldId: string;
  customWorld: WorldSpec | null;
  isPaused: boolean;
  dialogueNpcId: string | null;
  nearby: NearbyTarget | null;
  /** Increment to ask the player controller to return to the spawn point. */
  resetToken: number;
  setActiveWorld: (worldId: string) => void;
  setCustomWorld: (world: WorldSpec) => void;
  setPaused: (paused: boolean) => void;
  openDialogue: (npcId: string) => void;
  closeDialogue: () => void;
  setNearby: (target: NearbyTarget | null) => void;
  requestReset: () => void;
  exitWorld: () => void;
}

export const useGameStore = create<GameStore>()((set) => ({
  activeWorldId: DEFAULT_WORLD_ID,
  customWorld: null,
  isPaused: false,
  dialogueNpcId: null,
  nearby: null,
  resetToken: 0,
  setActiveWorld: (activeWorldId) =>
    set({ activeWorldId, isPaused: false, dialogueNpcId: null, nearby: null }),
  setCustomWorld: (customWorld) => set({ customWorld }),
  setPaused: (isPaused) => set({ isPaused }),
  openDialogue: (dialogueNpcId) => set({ dialogueNpcId, isPaused: false }),
  closeDialogue: () => set({ dialogueNpcId: null }),
  setNearby: (nearby) => set({ nearby }),
  requestReset: () => set((state) => ({ resetToken: state.resetToken + 1 })),
  exitWorld: () => set({ isPaused: false, dialogueNpcId: null, nearby: null }),
}));
