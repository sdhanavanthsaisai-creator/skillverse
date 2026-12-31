import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center gap-5 px-4 text-center">
      <Logo />
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface-2">
        <Compass className="h-6 w-6 text-secondary" aria-hidden="true" />
      </span>
      <p className="label-caps text-secondary">Error 404</p>
      <h1 className="text-3xl font-bold text-ink">This world does not exist yet.</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted">
        The page may have moved. Head back home, or jump into a playable world.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/world" variant="outline">
          Explore worlds
        </ButtonLink>
      </div>
    </div>
  );
}
