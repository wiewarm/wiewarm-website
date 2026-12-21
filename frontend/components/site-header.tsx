import Link from 'next/link';
import { FontSelector } from '@/components/font-selector';
import { SiteMenu } from '@/components/site-menu';

export function SiteHeader() {
  return <header className="site-header"><div className="site-shell header-inner">
    <div className="header-start">
      <SiteMenu />
      <Link className="brand" href="/" aria-label="wiewarm.ch Startseite">wiewarm.ch</Link>
    </div>
    <div className="header-tools"><FontSelector /></div>
  </div></header>;
}
