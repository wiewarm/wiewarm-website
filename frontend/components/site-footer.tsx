import Link from 'next/link';
import { CookieSettingsButton } from '@/components/cookie-consent';

export function SiteFooter() {
  return <footer className="site-footer" id="ueber">
    <div className="site-shell footer-inner">
    <p>© wiewarm.ch 2001–{new Date().getFullYear()}</p>
    <p>Daten unter <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>{' · '}<a href="https://github.com/wiewarm/wiewarm-website">Open Source</a></p>
    <nav aria-label="Rechtliches"><ul className="footer-links">
      <li><Link href="/datenschutz">Datenschutz</Link></li>
      {/* Opens a dialog instead of navigating, so it stays a button that looks like the links next to it. */}
      <li><CookieSettingsButton /></li>
    </ul></nav>
  </div></footer>;
}
