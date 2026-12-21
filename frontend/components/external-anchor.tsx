import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';

/** A link to another site: opens in a new tab and says so, visually and to screen readers. */
export function ExternalAnchor({ href, children }: { href: string; children: ReactNode }) {
  return <a className="external-anchor" href={href} target="_blank" rel="noreferrer">
    {children}<ExternalLink aria-hidden="true" /><span className="sr-only"> (öffnet in neuem Tab)</span>
  </a>;
}
