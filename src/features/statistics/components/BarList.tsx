import { formatCount } from '../../../shared/lib/format';

/** One bar. `value` null: not measured; `hidden`: 1 to 4 in a report, left out for privacy. */
export interface Bar {
  key: string | number;
  label: string;
  value: number | null;
  hidden?: boolean;
}

interface Props {
  bars: Bar[];
  /** Said by a screen reader before the list, e.g. "Zoekopdrachten per sport". */
  label: string;
  /** Shown when there are no bars at all. */
  empty?: string;
}

/**
 * Counts as horizontal bars, the longest first as given: label, bar, and the number at its tip.
 * One colour (the brand blue), as the bars are one measure. Divs with list roles instead of
 * ul/li, which the brand look turns into cards.
 */
export function BarList({ bars, label, empty = 'Nog niets gemeten.' }: Props) {
  if (bars.length === 0) return <p className="text-base">{empty}</p>;
  const max = Math.max(1, ...bars.map((bar) => (bar.hidden ? 0 : (bar.value ?? 0))));
  return (
    <div
      role="list"
      aria-label={label}
      // A container query, not a screen breakpoint: in a narrow box (half a grid) the label goes
      // above its bar, so the bar keeps room to show the difference.
      className="@container flex flex-col gap-3 [print-color-adjust:exact]"
    >
      {bars.map((bar) => (
        <div
          key={bar.key}
          role="listitem"
          className="grid gap-1 @lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] @lg:items-center @lg:gap-3"
        >
          <span className="truncate font-medium text-brand-dark" title={bar.label}>
            {bar.label}
          </span>
          {/* The padding keeps room for the number at the tip of the longest bar; a bar's width is
              a share of the rest, so the bars stay in proportion. */}
          <span className="flex min-w-0 items-center gap-2 pr-24">
            {!bar.hidden && bar.value !== null && bar.value > 0 && (
              <span
                aria-hidden="true"
                // Square at the start, a 4 px round end where the value is.
                className="block h-5 min-w-1 shrink-0 rounded-r bg-brand"
                style={{ width: `${(bar.value / max) * 100}%` }}
              />
            )}
            <span className="text-sm font-semibold whitespace-nowrap text-brand-dark">
              {barText(bar)}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

function barText(bar: Bar): string {
  if (bar.hidden) return 'minder dan 5';
  if (bar.value === null) return 'niet gemeten';
  return formatCount(bar.value);
}
