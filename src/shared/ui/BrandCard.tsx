import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /**
   * `brand`: blue with white text. `brand-card`: the lighter "card blue" (middle step of
   * "Hoe werkt het?"). `surface`: light blue with blue text.
   */
  tone: 'brand' | 'brand-card' | 'surface';
  /** The number of a step ("01"), shown in an orange box at the top. */
  step?: number;
}

const TONES = {
  // `on-brand` makes the headings and text inside white on the brand pages (brand.css).
  brand: 'on-brand bg-brand text-white',
  'brand-card': 'on-brand bg-brand-card text-white',
  surface: 'bg-surface text-brand',
};

/**
 * A card in a list, in the brand shape: two big rounded corners and the orange tab at the top.
 * Renders an `li`, so put it in a `ul` or `ol`.
 */
export function BrandCard({ children, tone, step }: Props) {
  return (
    <li className={`brand-shape relative flex flex-col items-stretch p-6 lg:p-7 ${TONES[tone]}`}>
      <span
        aria-hidden="true"
        className="absolute top-0 left-6 h-1.5 w-[70px] bg-accent lg:left-7"
      />
      {step !== undefined && (
        <span className="mt-4 inline-flex size-9 items-center justify-center self-start rounded-md rounded-br-xl bg-accent text-sm font-semibold text-brand-dark">
          <span className="sr-only">Stap </span>
          {String(step).padStart(2, '0')}
        </span>
      )}
      {children}
    </li>
  );
}
