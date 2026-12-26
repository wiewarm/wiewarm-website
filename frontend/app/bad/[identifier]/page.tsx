import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Banknote, ChartLine, Clock3, ExternalLink, Images, Info, Mail, MapPin, Phone, Sun, Waves } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { TemperatureHistory } from '@/components/temperature-history';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BackToListLink } from '@/components/back-to-list';
import { ImageGallery } from '@/components/image-gallery';
import { LocalForecast } from '@/components/local-forecast';
import { formatReadingDate } from '@/lib/format-date';
import { formatTemperature, temperatureWarmth } from '@/lib/format-temperature';
import { getLocalForecast, type DailyForecast } from '@/lib/meteoswiss';
import { getSwimmingLocation, getTemperatureTimeseries, latestLocationNews, normalizeRouteIdentifier, swimmingLocationExists, WiewarmApiError, type Basin, type SwimmingLocationDetail } from '@/lib/wiewarm-api';

type RouteParams = { identifier: string };

function isRecent(date: string, days: number): boolean {
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) && Date.now() - timestamp < days * 86_400_000 && Date.now() >= timestamp - 86_400_000;
}

function directionsUrl(location: Awaited<ReturnType<typeof getSwimmingLocation>>): string {
  const address = [location.address1, location.address2, location.postalCode, location.city].filter(Boolean).join(' ');
  const query = address || (location.latitude !== null && location.longitude !== null ? `${location.latitude},${location.longitude}` : location.city);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function isStale(basin: Basin): boolean {
  return basin.date ? !isRecent(basin.date, 7) : true;
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { identifier } = await params;
  const normalizedIdentifier = normalizeRouteIdentifier(identifier);
  try {
    const location = await getSwimmingLocation(normalizedIdentifier);
    const title = `${location.name}, ${location.city}`;
    const description = `Wassertemperaturen, Öffnungszeiten und Informationen für ${location.name} in ${location.city}.`;
    const image = location.images[0]?.original;
    return {
      title, description, alternates: { canonical: `/bad/${encodeURIComponent(normalizedIdentifier)}` },
      openGraph: { title, description, images: image ? [{ url: image }] : [] },
      twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images: image ? [image] : [] },
    };
  } catch {
    return { title: 'Bad nicht gefunden' };
  }
}

export default async function SwimmingLocationPage({ params }: { params: Promise<RouteParams> }) {
  const { identifier } = await params;
  const normalizedIdentifier = normalizeRouteIdentifier(identifier);
  let location;
  try {
    location = await getSwimmingLocation(normalizedIdentifier);
  } catch (error) {
    if (error instanceof WiewarmApiError && error.status === 404) notFound();
    if (error instanceof WiewarmApiError && error.status === 500 && !(await swimmingLocationExists(normalizedIdentifier))) notFound();
    throw error;
  }

  const addressLines = [location.address1, location.address2, [location.postalCode, location.city].filter(Boolean).join(' ')].filter(Boolean);
  const latestNews = latestLocationNews(location.notices, 1);
  const visibleNotices = latestNews.length ? [...latestNews, ...location.notices.filter((notice) => !latestNews.some((item) => item.date === notice.date && item.info === notice.info))] : location.notices;

  return <main id="main-content" className="site-shell detail-main">
    <BackToListLink />

    <header className="detail-hero"><h1>{location.name}</h1></header>

    <div className="detail-layout">
      <div className="detail-primary">
        <section className="detail-card" aria-labelledby="basins-heading">
          <div className="section-heading"><div className="section-icon"><Waves aria-hidden="true" /></div><div><h2 id="basins-heading">Becken & Temperaturen</h2></div></div>
          {location.basins.length ? <Table className="basin-table"><TableHeader><TableRow><TableHead>Becken</TableHead><TableHead>Temperatur</TableHead><TableHead>Status</TableHead><TableHead>Gemessen</TableHead></TableRow></TableHeader>
            <TableBody>{location.basins.map((basin) => <TableRow key={basin.beckenid}><TableCell><strong>{basin.name}</strong><small>{basin.type}</small></TableCell>
              <TableCell>{basin.temp === null ? '–' : <data className="temperature-value tabular-nums" value={basin.temp} data-warmth={temperatureWarmth(basin.temp)}>{formatTemperature(basin.temp)}</data>}</TableCell>
              <TableCell><Badge className="status-pill" variant="secondary" data-open={basin.status.toLocaleLowerCase('de-CH').includes('geöffnet') || undefined}>{basin.status || 'Unbekannt'}</Badge></TableCell>
              <TableCell><time dateTime={basin.date}>{basin.date ? formatReadingDate(basin.datePretty, basin.date) : '–'}</time>{isStale(basin) ? <small className="outdated-reading">Älterer Messwert</small> : null}</TableCell>
            </TableRow>)}</TableBody></Table> : <p className="muted-copy">Keine Beckenangaben verfügbar.</p>}

        </section>

        {visibleNotices.length ? <section className="detail-card" aria-labelledby="notices-heading"><div className="section-heading"><div className="section-icon"><Info aria-hidden="true" /></div><div><p>Gut zu wissen</p><h2 id="notices-heading">Aktuelle Mitteilungen</h2></div></div>
          <div className="notice-list">{visibleNotices.map((notice, index) => <article key={`${notice.date}-${index}`}><time dateTime={notice.date}>{formatReadingDate(notice.datePretty, notice.date)}</time><p>{notice.info}</p></article>)}</div>
        </section> : null}

        {location.openingHours ? <InfoBlock icon={<Clock3 />} title="Öffnungszeiten" text={location.openingHours} half /> : null}
        {location.prices ? <InfoBlock icon={<Banknote />} title="Preise" text={location.prices} half /> : null}
        {location.images.length ? <section className="detail-card" aria-labelledby="images-heading"><div className="section-heading"><div className="section-icon"><Images aria-hidden="true" /></div><div><h2 id="images-heading">Bilder</h2></div></div>
          <ImageGallery images={location.images} name={location.name} city={location.city} />
        </section> : null}
        {location.info ? <InfoBlock icon={<Info />} title="Weitere Informationen" text={location.info} /> : null}
      </div>

      <aside className="detail-sidebar">
        {(addressLines.length || location.phone || location.email || location.website) ? <section className="contact-card"><div className="section-heading"><div className="section-icon"><MapPin aria-hidden="true" /></div><h2>Adresse & Kontakt</h2></div>
          {addressLines.length ? <address>{addressLines.map((line) => <span key={line}>{line}</span>)}</address> : null}
          <div className="contact-links">{location.phone ? <a href={`tel:${location.phone.replace(/\s/g, '')}`}><Phone aria-hidden="true" /> {location.phone}</a> : null}
            {location.email ? <a href={`mailto:${location.email}`}><Mail aria-hidden="true" /> {location.email}</a> : null}
            {location.website ? <a href={location.website} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" /> Website</a> : null}</div>
          <a className="button-link" href={directionsUrl(location)} target="_blank" rel="noreferrer"><MapPin aria-hidden="true" /> Route öffnen</a>
        </section> : null}
        <Suspense fallback={<WeatherCard location={location} forecast={[]} />}><WeatherSection location={location} /></Suspense>
      </aside>
    </div>

    <Suspense fallback={null}><HistorySection location={location} /></Suspense>
  </main>;
}

// Weather and history are optional and streamed in, so slow or failing sources never block the page.
async function WeatherSection({ location }: { location: SwimmingLocationDetail }) {
  const forecast = await getLocalForecast(location.postalCode).catch((error: unknown) => {
    console.warn('Weather forecast unavailable', error instanceof Error ? error.message : error);
    return [];
  });
  return <WeatherCard location={location} forecast={forecast} />;
}

function WeatherCard({ location, forecast }: { location: SwimmingLocationDetail; forecast: DailyForecast[] }) {
  const uvIsRecent = location.uvDate && isRecent(location.uvDate, 7);
  if (!uvIsRecent && !forecast.length) return null;
  return <section className="weather-card" aria-labelledby="weather-heading"><div className="section-heading"><div className="section-icon sunny"><Sun aria-hidden="true" /></div><h2 id="weather-heading">Wetter</h2></div>
    {uvIsRecent && location.uvValue !== null ? <div className="uv-reading"><span>UV {location.uvValue}</span><small>{location.uvDatePretty}{location.uvStationName ? ` · ${location.uvStationName}` : ''}</small></div> : null}
    {forecast.length ? <LocalForecast days={forecast} /> : null}
  </section>;
}

async function HistorySection({ location }: { location: SwimmingLocationDetail }) {
  const series = await getTemperatureTimeseries(location.badid).catch((error: unknown) => {
    console.warn('Temperature history unavailable', error instanceof Error ? error.message : error);
    return null;
  });
  if (!series || !series.pools.length || !series.points.length) return null;
  return <section className="detail-card history-card" aria-labelledby="history-heading">
    <div className="section-heading"><div className="section-icon"><ChartLine aria-hidden="true" /></div><div><p>Verlauf</p><h2 id="history-heading">Temperaturverlauf</h2></div></div>
    <TemperatureHistory series={series} mainPoolIds={location.basins.filter((basin) => basin.isMain).map((basin) => basin.beckenid)} />
  </section>;
}

// Matches either an HTML anchor embedded in the API text (groups 1-2) or a bare URL (group 3).
const linkPattern = /<a\s[^>]*?href\s*=\s*["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>|((?:https?:\/\/|www\.)[^\s<>"]+)/gi;

function toHref(url: string): string | null {
  const href = url.trim().replace(/^www\./i, 'https://www.');
  return /^https?:\/\//i.test(href) ? href : null;
}

function linkify(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(linkPattern)) {
    const start = match.index;
    if (start > last) nodes.push(text.slice(last, start));
    last = start + match[0].length;
    if (match[3] === undefined) {
      const href = toHref(match[1]);
      const label = match[2].replace(/<[^>]*>/g, '') || match[1];
      nodes.push(href ? <a key={start} href={href} target="_blank" rel="noreferrer">{label}</a> : label);
      continue;
    }
    const url = match[3].replace(/[.,;:!?)\]]+$/, '');
    last -= match[3].length - url.length;
    nodes.push(<a key={start} href={toHref(url)!} target="_blank" rel="noreferrer">{url}</a>);
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function InfoBlock({ icon, title, text, half = false }: { icon: React.ReactNode; title: string; text: string; half?: boolean }) {
  return <section className={half ? 'detail-card detail-half' : 'detail-card'}><div className="section-heading"><div className="section-icon">{icon}</div><div><h2>{title}</h2></div></div><p className="preformatted">{linkify(text)}</p></section>;
}
