import Link from 'next/link';
import { CookieSettingsButton } from '@/components/cookie-consent';

// Shared by links and the link-styled cookie button; py-1 enlarges the tap target.
const linkClass = 'inline-block py-1 text-white underline underline-offset-4 hover:decoration-2';

export function SiteFooter() {
  return <footer className="site-footer py-7 text-sm" id="ueber">
    <div className="site-shell flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-6">
    <p>© wiewarm.ch 2001–{new Date().getFullYear()}</p>
    <p>Daten unter <a className={linkClass} href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>{' · '}<a className={linkClass} href="https://github.com/wiewarm/wiewarm-website">Open Source</a></p>
    <nav aria-label="Rechtliches"><ul className="flex flex-wrap items-center gap-x-1.5">
      <li><Link className={linkClass} href="/datenschutz">Datenschutz</Link></li>
      <li aria-hidden="true">·</li>
      {/* Opens a dialog instead of navigating, so it stays a button that looks like the links next to it. */}
      <li><CookieSettingsButton className={linkClass} /></li>
    </ul></nav>
  </div></footer>;
}
