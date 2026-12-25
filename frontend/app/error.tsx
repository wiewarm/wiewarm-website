'use client';

import { useTransition } from 'react';
import { ThermometerSun } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Covers every route, the swimming location pages included. The root layout stays rendered.
export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  const [pending, startTransition] = useTransition();

  return <main id="main-content" className="site-shell page-main"><section className="error-card"><ThermometerSun aria-hidden="true" />
    <p className="eyebrow">Kurze Abkühlung</p><h1>Das hat gerade nicht geklappt</h1>
    <p>Die Angaben konnten nicht geladen werden. Bitte versuche es in einem Moment erneut.</p>
    {/* retry() re-fetches the page from the server. The button stays focusable while pending, so keyboard focus is not lost. */}
    <Button className="button-link" disabled={pending} focusableWhenDisabled onClick={() => startTransition(() => retry())}>
      {pending ? 'Wird geladen…' : 'Erneut versuchen'}
    </Button>
    <output className="sr-only">{pending ? 'Die Angaben werden neu geladen.' : ''}</output>
  </section></main>;
}
