import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface Props {
  to: string;
  children: ReactNode;
  /**
   * `accent`: the main call to action (orange, dark navy text, arrow in a navy circle).
   * `brand`: a quieter blue button, e.g. on cards.
   */
  variant?: 'accent' | 'brand';
  /** Stretches the button to the full width of its container (step cards, mobile menu). */
  fullWidth?: boolean;
}

// The brand shape: small corners, with one big rounded corner at the bottom right.
const SHAPE = 'rounded-md rounded-br-3xl';

const VARIANTS = {
  accent: 'bg-accent text-brand-dark hover:bg-accent-hover',
  brand: 'bg-brand text-white hover:bg-brand-dark',
};

/**
 * A link that looks like a button, with an arrow. Brand guide: dark navy text on orange (white
 * text on orange is too hard to read); white is only used for the arrow inside the navy circle.
 */
export function ArrowLink({ to, children, variant = 'accent', fullWidth = false }: Props) {
  return (
    <Link
      to={to}
      className={`${SHAPE} ${VARIANTS[variant]} ${fullWidth ? 'flex w-full' : 'inline-flex'} min-h-11 items-center justify-between gap-4 py-2 pr-2 pl-5 text-[15px] font-semibold no-underline transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${variant === 'accent' ? 'bg-brand-dark text-white' : 'text-white'}`}
      >
        <ArrowIcon />
      </span>
    </Link>
  );
}

/** The arrow used next to text links and in buttons. Decorative: the link text says where it goes. */
export function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
      <path
        d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
