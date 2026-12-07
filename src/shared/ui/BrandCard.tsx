import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /**
   * `brand`: blue with white text. `brand-card`: the lighter "card blue" (middle step of
   * "Hoe werkt het?"). `surface`: light blue with blue text.
   */
  tone: 'brand' | 'brand-card' | 'surface';
}

const TONES = {
  brand: 'bg-brand text-white',
  'brand-card': 'bg-brand-card text-white',
  surface: 'bg-surface text-brand',
};

/**
 * A card in a list, in the brand shape: two big rounded corners and the orange tab at the top.
 * Renders an `li`, so put it in a `ul` or `ol`.
 */
export function BrandCard({ children, tone }: Props) {
  return (
    <li
      className={`relative flex flex-col items-stretch rounded-tl-[28px] rounded-br-[28px] p-6 lg:p-7 ${TONES[tone]}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-0 left-6 h-1.5 w-[70px] bg-accent lg:left-7"
      />
      {children}
    </li>
  );
}
