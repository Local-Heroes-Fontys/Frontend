import { Link } from 'react-router';

import { formatCount } from '../../../shared/lib/format';
import { ArrowIcon } from '../../../shared/ui/ArrowLink';

interface Props {
  to: string;
  text: string;
  /** The number in front, in orange. Null: not measured; left out: no number. */
  value?: number | null;
  /** A second, lighter line, e.g. the club and the date. */
  detail?: string;
}

/**
 * Something that may need action, as a block link inside a StatisticsBox: "55 zoekopdrachten
 * vonden niets ›". White on the box's light blue.
 */
export function AttentionLink({ to, text, value, detail }: Props) {
  return (
    <Link
      to={to}
      className="flex min-h-14 items-center gap-3 rounded-md rounded-br-2xl bg-white px-4 py-3 font-semibold text-brand-dark no-underline hover:underline focus-ring"
    >
      {value !== undefined && (
        <span className="text-2xl font-black text-accent-hover">
          {value === null ? '–' : formatCount(value)}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span>
          {text}
          {value === null && <span className="font-normal"> (niet gemeten)</span>}
        </span>
        {detail && <span className="text-sm font-normal text-body">{detail}</span>}
      </span>
      <ArrowIcon />
    </Link>
  );
}
