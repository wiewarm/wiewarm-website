import Link from 'next/link';
import { SiteMenu } from '@/components/site-menu';

export function SiteHeader() {
  return <header className="site-header"><div className="site-shell header-inner">
    <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
      <SiteMenu />
      <Link className="brand" href="/" aria-label="wiewarm.ch Startseite"><span>wiewarm.ch</span></Link>
    </div>
  </div></header>;
}
