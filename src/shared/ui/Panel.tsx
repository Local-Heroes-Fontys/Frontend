import type { ReactNode } from 'react';

import { useBrandLook } from '../hooks/useBrandLook';

interface Props {
  children: ReactNode;
  /**
   * `surface`: light blue, the default. `brand`: blue with white text, for the one thing to do next
   * (e.g. "Maak een gratis account"). `outline`: a light blue border, for side information.
   */
  tone?: 'surface' | 'brand' | 'outline';
  /** A button or link next to the text (below it on a phone), e.g. "Doe de check". */
  action?: ReactNode;
  /** `aside` for side information next to a form. */
  as?: 'div' | 'aside';
  /** `status` when the panel shows the result of something the user just did. */
  role?: 'status';
}

const TONES = {
  surface: 'bg-surface',
  // `on-brand` makes the headings and text inside white (brand.css).
  brand: 'on-brand bg-brand text-white',
  outline: 'border-2 border-surface',
};

/**
 * A block of text in the brand shape, on its own or with one action next to it. Its spacing, and
 * that of its parts, comes from brand.css (`.panel`), so neither it nor its content needs classes.
 * On the skeleton pages it is a plain grey box, like Card.
 */
export function Panel({ children, tone = 'surface', action, as: Element = 'div', role }: Props) {
  const look = useBrandLook()
    ? `panel brand-shape p-6 md:p-8 ${TONES[tone]}`
    : 'my-4 rounded-lg border border-gray-300 bg-white p-5';
  if (!action) {
    return (
      <Element role={role} className={look}>
        {children}
      </Element>
    );
  }
  return (
    <Element
      role={role}
      className={`${look} flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between`}
    >
      <div className="panel-body">{children}</div>
      {action}
    </Element>
  );
}
