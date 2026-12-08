import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Names the group for a screen reader, e.g. the question that the buttons answer. */
  labelledBy?: string;
}

/**
 * A row of buttons and links under a text, a form or a question (e.g. "Bekijk activiteiten" and
 * "Nog een kind toevoegen"). They wrap onto a new line on a small screen. Layout only, so it works
 * in both looks; the space above it comes from brand.css (`.actions`), as for other blocks.
 */
export function Actions({ children, labelledBy }: Props) {
  return (
    <div
      role={labelledBy ? 'group' : undefined}
      aria-labelledby={labelledBy}
      className="actions flex flex-row flex-wrap items-center gap-x-6 gap-y-3"
    >
      {children}
    </div>
  );
}
