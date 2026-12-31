import type { ReactNode } from 'react';

import { formatCount } from '../../../shared/lib/format';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import type { MetricText } from '../statisticsText';
import { MetricExplanation } from './MetricExplanation';

const COLUMNS = {
  3: 'sm:grid-cols-2 xl:grid-cols-3',
  4: 'sm:grid-cols-2 xl:grid-cols-4',
};

/**
 * A row of tiles: side by side on a laptop, two on a tablet, one on a phone. `ordered`: the tiles
 * are the steps of one way (shown, opened, interest), so a screen reader hears them as a list in
 * that order.
 */
export function StatTiles({
  columns = 3,
  ordered = false,
  children,
}: {
  columns?: keyof typeof COLUMNS;
  ordered?: boolean;
  children: ReactNode;
}) {
  const List = ordered ? 'ol' : 'ul';
  return <List className={`my-6 grid gap-4 ${COLUMNS[columns]}`}>{children}</List>;
}

interface StatTileProps {
  label: string;
  /** Null: not measured. Shown as such, never as 0 (business plan). */
  value: number | null;
  metric: MetricText | MetricText[];
  /** The period in words, e.g. from `periodLabel(meta)`, or "vandaag". */
  period: string;
  /** "Stap 1 van 3" above the label, for the steps of one way. */
  step?: string;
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
  step,
  comparison,
  detail,
  format = formatCount,
  empty = 'Niet gemeten',
}: StatTileProps) {
  return (
    <li>
      <div className="flex flex-col gap-1">
        {step && <Eyebrow>{step}</Eyebrow>}
        <p className="font-semibold text-brand">{label}</p>
      </div>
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
