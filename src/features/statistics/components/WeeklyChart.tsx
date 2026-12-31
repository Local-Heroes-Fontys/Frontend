import type { RefObject } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

import { formatCount } from '../../../shared/lib/format';
import type { MetricText } from '../statisticsText';
import { MetricExplanation } from './MetricExplanation';

/** One week of a chart. `hidden`: 1 to 4 in a report, left out for privacy. */
export interface ChartWeek {
  weekStart: string;
  value: number | null;
  partial: boolean;
  hidden?: boolean;
}

interface Props {
  title: string;
  weeks: ChartWeek[];
  /** What is counted, for the tooltip and the table: "bezoeken". */
  unit: string;
  /** Not in a report for outside the team, which has its own small print. */
  metric?: MetricText;
}

const HEIGHT = 240;
const MARGIN = { top: 16, right: 48, bottom: 32, left: 44 };

/**
 * A count per week as a line: one series in the brand blue, a light wash under it, the last value
 * named at its end. A week that is not measured is a gap, never a 0; a week that is not complete
 * (the month runs, or recording started during it) is an open dot. Hover a week for its number;
 * "Als tabel" has every number for a screen reader and for copying.
 */
export function WeeklyChart({ title, weeks, unit, metric }: Props) {
  const [box, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);

  const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 1);
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const values = weeks.map((week) => week.value).filter((value) => value !== null);
  const ticks = yTicks(Math.max(0, ...values));
  const top = ticks[ticks.length - 1] ?? 1;
  const x = (index: number) =>
    MARGIN.left + (weeks.length > 1 ? (index / (weeks.length - 1)) * innerWidth : innerWidth / 2);
  const y = (value: number) => MARGIN.top + innerHeight - (value / top) * innerHeight;
  const baseline = y(0);

  const segments = measuredRuns(weeks);
  const lastIndex = weeks.findLastIndex((week) => week.value !== null);
  const last = weeks[lastIndex];
  const step = weeks.length > 1 ? innerWidth / (weeks.length - 1) : innerWidth;
  // Every 4th week fits on a phone too; the last week is always named.
  const labelled = weeks.map((_, index) => index % 4 === 0 || index === weeks.length - 1);
  const hovered = active === null ? undefined : weeks[active];

  return (
    <div className="my-6 flex flex-col gap-3 brand-shape bg-surface p-6 [print-color-adjust:exact]">
      <h2>{title}</h2>
      <div ref={box} className="relative" onMouseLeave={() => setActive(null)}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`${title}. De getallen staan in de tabel eronder.`}
          className="block overflow-visible"
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={MARGIN.left + innerWidth}
                y1={y(tick)}
                y2={y(tick)}
                className={tick === 0 ? 'stroke-muted' : 'stroke-muted/60'}
                strokeWidth={1}
              />
              <text
                x={MARGIN.left - 10}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-body text-xs"
              >
                {formatCount(tick)}
              </text>
            </g>
          ))}

          {weeks.map(
            (week, index) =>
              labelled[index] && (
                <text
                  key={week.weekStart}
                  x={x(index)}
                  y={HEIGHT - 8}
                  textAnchor={index === 0 ? 'start' : index === weeks.length - 1 ? 'end' : 'middle'}
                  className="fill-body text-xs"
                >
                  {shortDate(week.weekStart)}
                </text>
              ),
          )}

          {segments.map((run) => {
            const points = run.map((index) => `${x(index)},${y(weeks[index]?.value ?? 0)}`);
            const first = run[0] ?? 0;
            const end = run[run.length - 1] ?? 0;
            return (
              <g key={first}>
                <path
                  d={`M${x(first)},${baseline} L${points.join(' L')} L${x(end)},${baseline} Z`}
                  className="fill-brand/10"
                />
                <polyline
                  points={points.join(' ')}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="stroke-brand"
                />
              </g>
            );
          })}

          {/* Open dots for incomplete weeks; the end dot carries a ring in the surface colour. */}
          {weeks.map((week, index) => {
            if (week.value === null) return null;
            const isLast = index === lastIndex;
            if (!week.partial && !isLast) return null;
            return (
              <circle
                key={week.weekStart}
                cx={x(index)}
                cy={y(week.value)}
                r={isLast ? 5 : 4}
                strokeWidth={2}
                className={week.partial ? 'fill-white stroke-brand' : 'fill-brand stroke-surface'}
              />
            );
          })}

          {last && last.value !== null && (
            <text
              x={x(lastIndex) + 10}
              y={y(last.value)}
              dominantBaseline="middle"
              className="fill-brand-dark text-sm font-semibold"
            >
              {formatCount(last.value)}
            </text>
          )}

          {hovered && active !== null && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1={MARGIN.top}
              y2={baseline}
              strokeWidth={1}
              className="stroke-brand-dark/40"
            />
          )}

          {/* Hover targets: a whole column per week, wider than the line itself. */}
          {weeks.map((week, index) => (
            <rect
              key={week.weekStart}
              x={x(index) - step / 2}
              y={MARGIN.top}
              width={step}
              height={innerHeight}
              fill="transparent"
              onMouseEnter={() => setActive(index)}
            />
          ))}
        </svg>

        {hovered && active !== null && (
          <div
            role="presentation"
            className="pointer-events-none absolute top-0 z-10 rounded-md bg-white px-3 py-2 text-sm whitespace-nowrap text-brand-dark shadow-lg"
            style={{
              left: Math.min(Math.max(x(active) - 70, 0), Math.max(width - 160, 0)),
            }}
          >
            <span className="block font-semibold">Week van {shortDate(hovered.weekStart)}</span>
            {weekValue(hovered, unit)}
          </div>
        )}
      </div>

      {weeks.some((week) => week.partial) && (
        <p className="text-sm">
          Open punt: niet de hele week (de maand loopt nog, of de meting begon in die week).
        </p>
      )}
      {metric && <MetricExplanation metric={metric} period="de laatste 12 weken" />}
      <details className="text-sm print:hidden">
        <summary className="cursor-pointer font-semibold text-brand">Als tabel</summary>
        <table className="mt-3 bg-white">
          <thead>
            <tr>
              <th scope="col">Week van</th>
              <th scope="col">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.weekStart}>
                <th scope="row">{shortDate(week.weekStart)}</th>
                <td data-label={unit}>{weekValue(week, unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** The width of the chart's box, so the text keeps its size on a phone (no scaled viewBox). */
function useWidth(): [RefObject<HTMLDivElement | null>, number] {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [box, width];
}

/** The runs of weeks with a value: one line each, so an unmeasured week is a gap. */
function measuredRuns(weeks: ChartWeek[]): number[][] {
  const runs: number[][] = [];
  let run: number[] = [];
  weeks.forEach((week, index) => {
    if (week.value === null) {
      if (run.length) runs.push(run);
      run = [];
    } else {
      run.push(index);
    }
  });
  if (run.length) runs.push(run);
  return runs;
}

/** 0 and three more round steps (1, 2 or 5 times a power of ten) above the highest value. */
function yTicks(max: number): number[] {
  const rough = Math.max(max, 1) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const nice = [1, 2, 5, 10].map((factor) => factor * power).find((s) => s >= rough) ?? rough;
  // Counts are whole numbers, so no step below 1.
  const step = Math.max(nice, 1);
  const count = Math.max(Math.ceil(max / step), 1);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** "14 sep" for "2026-09-14". Noon, so no time zone moves it to another day. */
function shortDate(day: string): string {
  return new Date(`${day}T12:00:00`).toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'short',
  });
}

function weekValue(week: ChartWeek, unit: string): string {
  if (week.hidden) return 'minder dan 5';
  if (week.value === null) return 'niet gemeten';
  const text = `${formatCount(week.value)} ${unit}`;
  return week.partial ? `${text} (niet de hele week)` : text;
}
