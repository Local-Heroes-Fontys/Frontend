import type { ReactNode } from 'react';

interface Props {
  /** The main content, usually a form. */
  children: ReactNode;
  /** Side information next to it on a laptop, below it on a phone (e.g. a Panel `as="aside"`). */
  aside: ReactNode;
}

/** A form with side information next to it, as on the log-in and sign-up pages. Layout only. */
export function WithAside({ children, aside }: Props) {
  return (
    // The first column is as wide as a form (max-w-2xl), so the side information sits right next
    // to it instead of at the far edge of a wide screen.
    <div className="with-aside grid items-start gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,42rem)_minmax(0,24rem)]">
      {children}
      {aside}
    </div>
  );
}
