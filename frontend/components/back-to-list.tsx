'use client';

import { useEffect, useSyncExternalStore, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

const STORAGE_KEY = 'wiewarm:list-url';
const LIST_ANCHOR = '#temperaturen';

/** Remembers the list URL (filters, sort, page) for this tab, so the detail page can link back to it. */
export function ListUrlRecorder({ url }: { url: string }) {
  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, url); } catch { /* storage blocked: the link falls back to "/" */ }
  }, [url]);
  return null;
}

type NavigationEntry = { url: string | null; index: number };
type NavigationLike = { entries(): NavigationEntry[]; currentEntry: NavigationEntry | null };

/** True when the previous history entry is the temperature list, so going back restores its state and scroll position. */
function previousEntryIsList(): boolean {
  const navigation = (window as Window & { navigation?: NavigationLike }).navigation;
  const current = navigation?.currentEntry;
  if (!navigation || !current || current.index < 1) return false;
  const previous = navigation.entries()[current.index - 1];
  if (!previous?.url) return false;
  const url = new URL(previous.url);
  return url.origin === window.location.origin && url.pathname === '/';
}

const noSubscription = () => () => {};

function readListHref(): string {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored?.startsWith('/') && stored !== '/') return `${stored}${LIST_ANCHOR}`;
  } catch { /* storage blocked: fall back to "/" */ }
  return '/';
}

export function BackToListLink() {
  const router = useRouter();
  // The stored URL only changes on the list page, so there is nothing to subscribe to here.
  const href = useSyncExternalStore(noSubscription, readListHref, () => '/');

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Leave modified clicks (new tab, new window) to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!previousEntryIsList()) return;
    event.preventDefault();
    router.back();
  }

  return <Link href={href} onClick={handleClick} className="back-link"><ArrowLeft aria-hidden="true" /> Alle Temperaturen</Link>;
}
