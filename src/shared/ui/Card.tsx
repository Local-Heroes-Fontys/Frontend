import type { ReactNode } from 'react';

import { useBrandLook } from '../hooks/useBrandLook';

interface Props {
  title?: ReactNode;
  /** Small text next to the title, e.g. a status badge. */
  aside?: ReactNode;
  children: ReactNode;
  /** Buttons and links at the bottom of the card. */
  actions?: ReactNode;
}

const LOOKS = {
  skeleton: {
    card: 'mb-4 rounded-lg border border-gray-300 bg-white p-5 shadow-sm',
    title: 'm-0 text-lg font-semibold',
    actions: 'mt-4 flex flex-wrap items-center gap-2 border-t border-gray-200 pt-3',
  },
  // The brand shape (two big rounded corners) on light blue, as the cards on the home page.
  brand: {
    card: 'brand-panel mb-6 rounded-tl-[28px] rounded-br-[28px] bg-surface p-6 md:p-8',
    title: 'm-0! text-2xl font-bold text-brand',
    actions: 'mt-6 flex flex-wrap items-center gap-3 border-t border-muted pt-5',
  },
};

/**
 * One block on a page (a section, an item, a form). Grey on the skeleton pages; on the brand pages
 * (see `useBrandLook`) it takes the brand shape and colours.
 */
export function Card({ title, aside, children, actions }: Props) {
  const look = LOOKS[useBrandLook() ? 'brand' : 'skeleton'];
  return (
    <div className={look.card}>
      {(title || aside) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className={look.title}>{title}</h2>}
          {aside}
        </div>
      )}
      {children}
      {actions && <div className={look.actions}>{actions}</div>}
    </div>
  );
}
