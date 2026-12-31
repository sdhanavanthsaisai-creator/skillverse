import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center gap-5 px-4 text-center">
      <Logo />
      <span className="border-line bg-surface-2 grid h-14 w-14 place-items-center rounded-2xl border">
        <Compass className="text-secondary h-6 w-6" aria-hidden="true" />
      </span>
      <p className="label-caps text-secondary">Error 404</p>
      <h1 className="text-ink text-3xl font-bold">This world does not exist yet.</h1>
      <p className="text-muted max-w-md text-sm leading-relaxed">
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
