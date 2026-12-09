import type { ReactNode } from 'react';

/**
 * The grid of activity cards (`ActivityCard`): one column on a phone, two on a tablet, three on a
 * laptop. Used by the activity list, the saved activities and the interests, so they line up.
 */
export function ActivityCardList({ children }: { children: ReactNode }) {
  return <ul className="md:grid-cols-2 xl:grid-cols-3">{children}</ul>;
}
