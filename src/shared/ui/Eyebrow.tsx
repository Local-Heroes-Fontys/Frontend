import type { ReactNode } from 'react';

import { useBrandLook } from '../hooks/useBrandLook';

/**
 * The small label in capitals above a title or a question, e.g. "Voetbal · 7-10 jaar" or
 * "Stap 1 van 2". Orange in the brand look, grey on the skeleton pages.
 */
export function Eyebrow({ children }: { children: ReactNode }) {
  const colour = useBrandLook() ? 'text-accent-hover' : 'text-gray-500';
  return <p className={`text-label font-semibold tracking-wide uppercase ${colour}`}>{children}</p>;
}
