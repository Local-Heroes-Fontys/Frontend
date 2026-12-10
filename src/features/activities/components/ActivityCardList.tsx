import type { ReactNode } from 'react';

interface Props {
  /** The `ActivityCard`s. */
  children: ReactNode;
}

/**
 * The grid of activity cards (`ActivityCard`): one column on a phone, two on a tablet, three on a
 * laptop. Used by the activity list, the saved activities and the interests, so they line up.
 */
export function ActivityCardList({ children }: Props) {
  return <ul className="md:grid-cols-2 xl:grid-cols-3">{children}</ul>;
}
