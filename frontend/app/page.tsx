import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUp, ChevronLeft, ChevronRight, Search, ThermometerSun, X } from 'lucide-react';
import { PageSizeSelect } from '@/components/page-size-select';
import { SearchAutocomplete } from '@/components/search-autocomplete';
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ListUrlRecorder } from '@/components/back-to-list';
import { CantonSelect } from '@/components/canton-select';
import { formatTemperature, temperatureWarmth } from '@/lib/format-temperature';
import { formatReadingDate, isOutdatedReading } from '@/lib/format-date';
import { getCurrentTemperatures } from '@/lib/wiewarm-api';
import { filterAndSortTemperatures, parseTemperatureQuery, toQueryString, type SortColumn, type TemperatureQuery } from '@/lib/temperature-query';

type Params = Record<string, string | string[] | undefined>;
const columnLabels: Record<SortColumn, string> = { ort: 'Ort', bad: 'Bad / Gewässer', becken: 'Messstelle', temp: 'Temperatur', date: 'Gemessen', plz: 'PLZ', kanton: 'Kanton' };

function SortLink({ column, query }: { column: SortColumn; query: TemperatureQuery }) {
  const active = query.sort === column;
  const nextDirection = active && query.direction === 'asc' ? 'desc' : 'asc';
  return <Link className="sort-link" href={`/?${toQueryString(query, { sort: column, direction: nextDirection, page: 1 })}#temperaturen`} aria-label={`${columnLabels[column]} sortieren`}>
    {columnLabels[column]}{active ? (query.direction === 'asc' ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />) : null}
  </Link>;
}

export default async function Home({ searchParams }: { searchParams?: Promise<Params> }) {
  const query = parseTemperatureQuery((await searchParams) ?? {});
  let rows;
  try {
    rows = await getCurrentTemperatures();
  } catch (error) {
    console.error('Could not load current temperatures', error);
    return <TemperatureError />;
  }

  const filtered = filterAndSortTemperatures(rows, query);
  const resultLabel = filtered.length === 1 ? 'Eintrag' : 'Einträge';
  const pageSize = query.pageSize === 'all' ? Math.max(filtered.length, 1) : query.pageSize;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(query.page, pageCount);
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const cantons = [...new Set([...rows.map((row) => row.kanton), query.kanton].filter(Boolean))].sort();
  const suggestions = [...new Set(rows.flatMap((row) => [row.ort, row.bad]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de-CH'));
  const hasFilters = Boolean(query.q || query.ort || query.bad || query.becken || query.plz || query.kanton);

  const listQuery = toQueryString(query);

  return <main id="main-content" className="site-shell page-main">
    <ListUrlRecorder url={listQuery ? `/?${listQuery}` : '/'} />
    <section className="finder-card" id="temperaturen" aria-label={`Temperatursuche mit ${rows.length} Messwerten`}>
      <form key={`search-${toQueryString(query)}`} className="filter-bar" action="/#temperaturen" method="get"
        toolname="search_water_temperatures"
        tooldescription="Search current water temperatures of Swiss pools, lakes and rivers on wiewarm.ch. Shows a table with place, pool, measuring point, temperature in °C, measurement time, postcode and canton."
        toolautosubmit="">
        <SearchAutocomplete suggestions={suggestions} defaultValue={query.q} placeholder="Ort, Badi oder Gewässer suchen …" />
        <CantonSelect cantons={cantons} value={query.kanton} />
        <button type="submit" hidden>Suchen</button>
        <input type="hidden" name="sort" value={query.sort} /><input type="hidden" name="direction" value={query.direction} />
        <input type="hidden" name="pageSize" value={query.pageSize} />
        {(['ort', 'bad', 'becken', 'plz'] as const).map((key) => query[key] ? <input key={key} type="hidden" name={key} value={query[key]} /> : null)}
      </form>

      <div className="result-bar"><div className="result-summary"><p><strong>{filtered.length}</strong> {resultLabel}</p>{hasFilters ? <Link className="clear-filters" href={`/?${toQueryString(query, { q: '', ort: '', bad: '', becken: '', plz: '', kanton: '', page: 1 })}#temperaturen`}><X aria-hidden="true" /> Filter löschen</Link> : null}</div>
        <form key={`size-${toQueryString(query)}`} action="/#temperaturen" method="get" className="page-size-form">
          {(['q', 'ort', 'bad', 'becken', 'plz', 'kanton', 'sort', 'direction'] as const).map((key) => query[key] ? <input key={key} type="hidden" name={key} value={String(query[key])} /> : null)}
          <label htmlFor="page-size">Pro Seite</label>
          <PageSizeSelect pageSize={query.pageSize} />
        </form>
      </div>

      {visible.length ? <Table className="temperature-table"><TableHeader><TableRow>
        {(['ort', 'bad', 'becken', 'temp', 'date', 'plz', 'kanton'] as SortColumn[]).map((column) => <TableHead key={column} aria-sort={query.sort === column ? (query.direction === 'asc' ? 'ascending' : 'descending') : undefined}><SortLink column={column} query={query} /></TableHead>)}
      </TableRow></TableHeader><TableBody>{visible.map((row) => <TableRow key={row.beckenid}>
        <TableCell className="location-cell">{row.ort}</TableCell>
        <TableCell><Link className="pool-link" href={`/bad/${encodeURIComponent(row.badidText)}`}>{row.bad}</Link></TableCell>
        <TableCell>{row.becken}</TableCell><TableCell><data className="temperature-value tabular-nums" value={row.temp} data-warmth={temperatureWarmth(row.temp)}>{formatTemperature(row.temp)}</data></TableCell>
        <TableCell><time className="whitespace-nowrap tabular-nums" dateTime={row.date}>{formatReadingDate(row.datePretty, row.date)}</time>{isOutdatedReading(row.date) ? <small className="outdated-reading">Älterer Messwert</small> : null}</TableCell><TableCell><span className="whitespace-nowrap tabular-nums">{row.plz || '–'}</span></TableCell>
        <TableCell><span className="canton-pill">{row.kanton || '–'}</span></TableCell>
      </TableRow>)}</TableBody></Table> : <div className="empty-state"><Search aria-hidden="true" /><h2>Hier ist es noch ganz still.</h2><p>Für diese Suche haben wir keine Messwerte. Versuche einen anderen Ort.</p><Link className="button-link" href="/#temperaturen">Alle Temperaturen anzeigen <ArrowRight aria-hidden="true" /></Link></div>}

      {query.pageSize !== 'all' && pageCount > 1 ? <Pagination className="table-pagination" aria-label="Seitennavigation"><PaginationContent>
        <PaginationItem><PaginationLink className="pagination-arrow" href={page > 1 ? `/?${toQueryString(query, { page: page - 1 })}#temperaturen` : undefined} aria-label="Vorherige Seite" aria-disabled={page <= 1}><ChevronLeft aria-hidden="true" /></PaginationLink></PaginationItem>
        <PaginationItem><span className="page-indicator">Seite {page} von {pageCount}</span></PaginationItem>
        <PaginationItem><PaginationLink className="pagination-arrow" href={page < pageCount ? `/?${toQueryString(query, { page: page + 1 })}#temperaturen` : undefined} aria-label="Nächste Seite" aria-disabled={page >= pageCount}><ChevronRight aria-hidden="true" /></PaginationLink></PaginationItem>
      </PaginationContent></Pagination> : null}
    </section>
  </main>;
}

function TemperatureError() {
  return <main id="main-content" className="site-shell page-main"><section className="error-card"><ThermometerSun aria-hidden="true" />
    <p className="eyebrow">Kurze Abkühlung</p><h1>Temperaturen gerade nicht erreichbar</h1>
    <p>Die aktuellen Messwerte konnten nicht geladen werden. Bitte versuche es in einem Moment erneut.</p>
    <Link className="button-link" href="/">Erneut versuchen</Link>
  </section></main>;
}
