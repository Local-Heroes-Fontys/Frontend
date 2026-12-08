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
    <div className="with-aside grid items-start gap-x-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      {children}
      {aside}
    </div>
  );
}
