'use client';

import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { formatTemperature } from '@/lib/format-temperature';
import {
  DEFAULT_RANGE_DAYS,
  RANGE_OPTIONS,
  defaultPoolIds,
  formatLongDate,
  formatShortDate,
  hasReadings,
  sliceRange,
  summarizeReadings,
  type RangeDays,
  type TemperatureTimeseries,
} from '@/lib/timeseries';

// Defined as --chart-1 to --chart-8 in globals.css.
const COLORS = Array.from({ length: 8 }, (_, index) => `var(--chart-${index + 1})`);

const round1 = (value: number | null) => (value === null ? null : Math.round(value * 10) / 10);

export function TemperatureHistory({ series, mainPoolIds }: { series: TemperatureTimeseries; mainPoolIds: string[] }) {
  const { pools, points } = series;
  const [days, setDays] = useState<RangeDays>(DEFAULT_RANGE_DAYS);
  const [selected, setSelected] = useState<string[]>(() => defaultPoolIds(pools, mainPoolIds));

  const config = useMemo<ChartConfig>(
    () => Object.fromEntries(pools.map((pool, index) => [pool.beckenid, { label: pool.name, color: COLORS[index % COLORS.length] }])),
    [pools],
  );
  const visiblePoints = useMemo(() => sliceRange(points, days), [points, days]);
  const chartData = useMemo(
    () => visiblePoints.map((point) => ({ date: point.date, ...Object.fromEntries(selected.map((id) => [id, round1(point.temperatures[id] ?? null)])) })),
    [visiblePoints, selected],
  );
  const shownPools = pools.filter((pool) => selected.includes(pool.beckenid));
  const summaries = shownPools.map((pool) => ({ ...pool, readings: summarizeReadings(visiblePoints, pool.beckenid) }));
  const missingPools = summaries.filter((pool) => !pool.readings);
  const first = visiblePoints[0]?.date;
  const last = visiblePoints.at(-1)?.date;

  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  return <div className="history">
    <div className="history-controls">
      <fieldset className="history-control">
        <legend>Zeitraum</legend>
        <div className="history-chips">
          {RANGE_OPTIONS.map((option) => <button key={option} type="button" className="history-chip" aria-pressed={days === option} onClick={() => setDays(option)}>{option} Tage</button>)}
        </div>
      </fieldset>
      {pools.length > 1 ? <fieldset className="history-control">
        <legend>Becken</legend>
        <div className="history-chips">
          {pools.map((pool, index) => <label key={pool.beckenid} className="history-chip history-pool" data-checked={selected.includes(pool.beckenid)}>
            <input type="checkbox" checked={selected.includes(pool.beckenid)} onChange={() => toggle(pool.beckenid)} />
            <span className="history-swatch" style={{ background: COLORS[index % COLORS.length] }} aria-hidden="true" />{pool.name}
          </label>)}
        </div>
      </fieldset> : null}
    </div>

    {shownPools.length === 0
      ? <p className="muted-copy history-empty">Bitte wähle mindestens ein Becken aus.</p>
      : !hasReadings(visiblePoints, selected)
        ? <p className="muted-copy history-empty">Keine Messwerte im gewählten Zeitraum.</p>
        : <>
          <ul className="sr-only" aria-label="Zusammenfassung des Temperaturverlaufs">
            {summaries.map(({ beckenid, name, readings }) => readings ? <li key={beckenid}>{name}: tiefster Wert {formatTemperature(readings.min)}, höchster Wert {formatTemperature(readings.max)}, letzter Wert {formatTemperature(readings.last)} am {formatLongDate(readings.lastDate)}.</li> : null)}
          </ul>
          <ChartContainer config={config} className="history-chart">
            <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickFormatter={formatShortDate} tickMargin={8} minTickGap={24} axisLine={false} tickLine={false} />
              <YAxis unit="°" width={44} domain={['auto', 'auto']} allowDecimals={false} tickMargin={4} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent className="history-tooltip" labelFormatter={(value) => formatLongDate(String(value))} />} />
              {shownPools.map((pool) => <Line key={pool.beckenid} dataKey={pool.beckenid} name={pool.name} stroke={`var(--color-${pool.beckenid})`} strokeWidth={2.5} dot={{ r: 2 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />)}
            </LineChart>
          </ChartContainer>
          <div>
            {/* Always rendered, so screen readers announce changes when the range or pools change. */}
            <output className="history-missing">{missingPools.length ? `${missingPools.map((pool) => pool.name).join(', ')}: keine Messwerte in diesem Zeitraum.` : ''}</output>
            <p className="history-note">Tagesdurchschnitt in °C{first && last ? ` · ${formatLongDate(first)} bis ${formatLongDate(last)}` : ''}. Lücken bedeuten: keine Messung an diesem Tag.</p>
          </div>
        </>}
  </div>;
}
