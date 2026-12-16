import type { ReactNode } from 'react';

interface Props {
  /** The `ActivityCard`s. */
  children: ReactNode;
  /**
   * Every card the same size, the buttons in one line (`even-cards` in brand.css): for cards with
   * the same parts, such as the review queue. A long name is cut off after two lines, so give the
   * h3 a `title`.
   */
  even?: boolean;
}

/**
 * The grid of activity cards (`ActivityCard`): one column on a phone, two on a tablet, three on a
 * laptop. Used by the activity list, the saved activities and the interests, so they line up.
 */
export function ActivityCardList({ children, even = false }: Props) {
  return (
    <ul className={`${even ? 'even-cards ' : ''}md:grid-cols-2 xl:grid-cols-3`}>{children}</ul>
  );
}
