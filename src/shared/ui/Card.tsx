import type { ReactNode } from 'react';

interface Props {
  title?: ReactNode;
  /** Small text next to the title, e.g. a status badge. */
  aside?: ReactNode;
  children: ReactNode;
  /** Buttons and links at the bottom of the card. */
  actions?: ReactNode;
}

/**
 * A white block with a border: one thing on a page (a section, an item, a form). Structure only;
 * the design team restyles it here for every page at once.
 */
export function Card({ title, aside, children, actions }: Props) {
  return (
    <div className="mb-4 rounded-lg border border-gray-300 bg-white p-5 shadow-sm">
      {(title || aside) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="m-0 text-lg font-semibold">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
      {actions && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-200 pt-3">
          {actions}
        </div>
      )}
    </div>
  );
}
