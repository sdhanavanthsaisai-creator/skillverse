'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { useGameStore } from '@/stores/game-store';
import { useMissionStore } from '@/stores/mission-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';

/** Local-only progress reset with a confirmation step. */
export function ResetProgressCard() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const resetProgress = usePlayerStore((state) => state.resetProgress);
  const pushToast = useUiStore((state) => state.pushToast);
  const exitWorld = useGameStore((state) => state.exitWorld);

  const confirmReset = () => {
    resetProgress();
    useMissionStore.setState({ drafts: {}, lastRun: {} });
    exitWorld();
    setOpen(false);
    pushToast({
      tone: 'info',
      title: 'Local progress cleared',
      description: 'You can start a fresh profile whenever you are ready.',
    });
    router.push('/');
  };

  return (
    <Card className="border-danger/25">
      <CardLabel className="text-danger">Local data</CardLabel>
      <CardTitle className="mt-1">Start over</CardTitle>
      <p className="text-muted mt-2 max-w-2xl text-sm leading-relaxed">
        Reset clears your profile, XP, completed missions, achievements, roadmap and saved code
        drafts in this browser. Data already synced to your Supabase account is not deleted.
      </p>
      <Button variant="danger" className="mt-4" onClick={() => setOpen(true)}>
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Reset local progress
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Reset local progress?">
        <p className="text-muted text-sm leading-relaxed">
          This removes your profile, XP, streak, missions, achievements, roadmap and code drafts
          from this browser. This action cannot be undone.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmReset}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Yes, reset everything
          </Button>
        </div>
      </Modal>
    </Card>
  );
}
