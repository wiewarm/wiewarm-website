'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './cookie-consent.css';
import { CONSENT_KEY, CONSENT_SECONDS, isPrivatePath, parseConsent, type Consent } from '@/lib/consent';
import { startAnalytics, stopAnalytics, trackPage } from '@/lib/analytics';

const ConsentContext = createContext<() => void>(() => {});

function readConsent(): Consent | null {
  try { return parseConsent(localStorage.getItem(CONSENT_KEY)); } catch { return null; }
}

export function CookieSettingsButton({ className = 'cookie-settings-link' }: { className?: string }) {
  const open = useContext(ConsentContext);
  return <button type="button" className={className} onClick={open}>Cookie-Einstellungen</button>;
}

export function CookieConsent({ measurementId, children }: { measurementId: string; children: ReactNode }) {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const path = usePathname();
  const bannerRef = useRef<HTMLElement>(null);
  const [bannerHeight, setBannerHeight] = useState(0);
  // Set when the banner is opened from a "Cookie-Einstellungen" button: focus moves into the banner and back on close.
  const returnFocusRef = useRef<HTMLElement | null>(null);

  function openSettings() {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // Already open (first visit): the effect below does not run again, so focus the banner here.
    if (open) bannerRef.current?.focus();
    setOpen(true);
  }

  function close() {
    setOpen(false);
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    // Wait until the banner has left the DOM, so focus does not stay on a removed button.
    if (target) requestAnimationFrame(() => { if (target.isConnected) target.focus(); });
  }

  useEffect(() => {
    if (open && returnFocusRef.current) bannerRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open || !bannerRef.current) return;
    const observer = new ResizeObserver(([entry]) => setBannerHeight(entry.target.getBoundingClientRect().height));
    observer.observe(bannerRef.current);
    return () => observer.disconnect();
  }, [open]);

  useEffect(() => {
    function sync() {
      const saved = readConsent();
      setConsent(saved);
      setReady(true);
      if (!saved) setOpen(true);
      if (!saved?.analytics && stopAnalytics()) window.location.reload();
    }
    function storage(event: StorageEvent) { if (event.key === CONSENT_KEY || event.key === null) sync(); }
    sync();
    window.addEventListener('storage', storage);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', storage);
      window.removeEventListener('focus', sync);
    };
  }, []);

  useEffect(() => {
    if (!consent) return;
    const expiresAt = consent.expiresAt;
    let timer: number;
    function expire() {
      if (expiresAt > Date.now()) {
        timer = window.setTimeout(expire, Math.min(expiresAt - Date.now(), 2_147_483_647));
        return;
      }
      setConsent(null);
      setOpen(true);
      if (stopAnalytics()) window.location.reload();
    }
    expire();
    return () => window.clearTimeout(timer);
  }, [consent]);

  useEffect(() => {
    if (!ready) return;
    if (isPrivatePath(path) || !measurementId || !consent?.analytics || consent.expiresAt <= Date.now()) {
      if (stopAnalytics()) window.location.reload();
      return;
    }
    startAnalytics(measurementId);
    trackPage(path);
  }, [consent, measurementId, path, ready]);

  function choose(analytics: boolean) {
    const next: Consent = { version: 1, analytics, expiresAt: Date.now() + CONSENT_SECONDS * 1000 };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    } catch {
      if (analytics) {
        setError('Deine Auswahl konnte nicht gespeichert werden. Die Analyse bleibt ausgeschaltet. Du kannst die Website mit «Nur notwendige» nutzen.');
        return;
      }
    }
    setConsent(next);
    close();
    setError('');
    if (!analytics && stopAnalytics()) window.location.reload();
  }

  return <ConsentContext.Provider value={openSettings}>
    {/* First in the DOM so keyboard and screen reader users reach it before the page; CSS keeps it at the bottom. */}
    {open && <section ref={bannerRef} className="cookie-banner" aria-labelledby="cookie-banner-title" tabIndex={-1}>
        <div className="site-shell cookie-banner-inner">
          <div className="cookie-banner-copy">
            <h2 id="cookie-banner-title">Cookies und Datenschutz</h2>
            <p>Wir verwenden notwendige Speicherung für Anmeldung und Einstellungen.
              {measurementId ? ' Google Analytics für Besuchsstatistiken laden wir nur mit Deiner Zustimmung. Dabei erhält Google Nutzungs- und Gerätedaten sowie Deine IP-Adresse; eine Verarbeitung in den USA ist möglich. Werbung ist ausgeschaltet.' : ' Google Analytics ist auf dieser Umgebung ausgeschaltet.'}
            </p>
            <p className="cookie-banner-details">Deine Auswahl gilt für 180 Tage und lässt sich jederzeit über «Cookie-Einstellungen» ändern.{' '}
              <Link href="/datenschutz">Mehr zum Datenschutz</Link>
            </p>
            {error && <p role="alert">{error}</p>}
          </div>
          <div className="cookie-banner-controls">
            <div className="cookie-banner-actions">
              <button type="button" onClick={() => choose(false)}>Nur notwendige</button>
              {measurementId && <button type="button" onClick={() => choose(true)}>Alle akzeptieren</button>}
            </div>
            <button type="button" className="cookie-settings-link" onClick={close}>Ohne Änderung schliessen</button>
          </div>
        </div>
      </section>}
    {children}
    {/* Reserves the banner height at the page end, so the fixed banner never covers the footer. */}
    {open && <div aria-hidden="true" style={{ height: bannerHeight }} />}
  </ConsentContext.Provider>;
}
