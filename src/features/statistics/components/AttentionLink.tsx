import { Link } from 'react-router';

import { formatCount } from '../../../shared/lib/format';
import { ArrowIcon } from '../../../shared/ui/ArrowLink';

interface Props {
  to: string;
  text: string;
  /** The number in front, in orange. Null: not measured; left out: no number (a report). */
  value?: number | null;
}

/** A thing that may need action, as a block link: "248 zoekopdrachten vonden niets ›". */
export function AttentionLink({ to, text, value }: Props) {
  return (
    <Link
      to={to}
      className="flex min-h-14 items-center gap-3 rounded-md rounded-br-2xl bg-surface px-4 py-3 font-semibold text-brand-dark no-underline hover:underline focus-ring"
    >
      {value !== undefined && (
        <span className="text-2xl font-black text-accent-hover">
          {value === null ? '–' : formatCount(value)}
        </span>
      )}
      <span className="flex-1">
        {text}
        {value === null && <span className="font-normal"> (niet gemeten)</span>}
      </span>
      <ArrowIcon />
    </Link>
  );
}
