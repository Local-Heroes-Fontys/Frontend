import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { ArrowIcon } from './ArrowLink';

interface Props {
  to: string;
  children: ReactNode;
  /** `brand`: blue text on a light background. `light`: white text on a blue background. */
  tone?: 'brand' | 'light';
}

const TONES = {
  brand: 'font-semibold text-brand',
  light: 'font-medium text-white',
};

/** A quiet text link with an arrow, for a second way next to (or below) an `ArrowLink`. */
export function ArrowTextLink({ to, children, tone = 'brand' }: Props) {
  return (
    <Link
      to={to}
      className={`arrow-link inline-flex min-h-11 items-center gap-2 rounded hover:underline focus-ring ${TONES[tone]}`}
    >
      {children} <ArrowIcon />
    </Link>
  );
}
