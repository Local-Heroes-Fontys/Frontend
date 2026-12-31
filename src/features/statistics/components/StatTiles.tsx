import type { ReactNode } from 'react';

import { formatCount } from '../../../shared/lib/format';
import type { MetricText } from '../statisticsText';
import { MetricExplanation } from './MetricExplanation';

/** A row of tiles: three side by side on a laptop, two on a tablet, one on a phone. */
export function StatTiles({ children }: { children: ReactNode }) {
  return <ul className="my-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>;
}

interface StatTileProps {
  label: string;
  /** Null: not measured. Shown as such, never as 0 (business plan). */
  value: number | null;
  metric: MetricText;
  /** The period in words, e.g. from `periodLabel(meta)`, or "vandaag". */
  period: string;
  /** The change from the earlier period (`comparisonText`). */
  comparison?: string | null;
  /** A line of context under the number, e.g. "bij 24 clubs". */
  detail?: ReactNode;
  /** `formatPercent` for a share; counts by default. */
  format?: (value: number) => string;
  /** What to show instead of a null value. */
  empty?: string;
}

/** One number with its label and its explanation (metric id, definition, source, period). */
export function StatTile({
  label,
  value,
  metric,
  period,
  comparison,
  detail,
  format = formatCount,
  empty = 'Niet gemeten',
}: StatTileProps) {
  return (
    <li>
      <p className="font-semibold text-brand">{label}</p>
      {value === null ? (
        <p className="text-2xl font-bold text-body">{empty}</p>
      ) : (
        <p className="text-4xl leading-none font-black text-brand-dark">{format(value)}</p>
      )}
      {comparison && <p className="text-sm">{comparison}</p>}
      {detail && <p className="text-sm">{detail}</p>}
      <div className="mt-auto">
        <MetricExplanation metric={metric} period={period} />
      </div>
    </li>
  );
}
