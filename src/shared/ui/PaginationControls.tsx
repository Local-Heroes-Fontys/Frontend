import type { Pagination } from '../api/types';
import { ArrowIcon } from './ArrowLink';

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

/**
 * "Vorige", where the user is, and "Volgende" under a list. Layout only, so it works in both
 * looks; like `Actions`, brand.css spaces it (`.actions`). The number of results is not repeated
 * here: the page says it above the list ("27 activiteiten gevonden").
 */
export function PaginationControls({ pagination, onPageChange }: Props) {
  const { page, totalPages } = pagination;
  // One page needs no page buttons: every list gets this, not only the activity list. Not when the
  // list is on a later page, though: deleting the last item there leaves "page 2 of 1", and without
  // "Vorige" there would be no way back.
  if (totalPages <= 1 && page <= 1) return null;

  // The buttons are under the list: start the new page at the top, not at its last cards.
  function goTo(next: number) {
    onPageChange(next);
    window.scrollTo(0, 0);
  }

  return (
    <nav
      aria-label="Pagina's"
      className="actions flex flex-row flex-wrap items-center gap-x-4 gap-y-3"
    >
      <button type="button" disabled={page <= 1} onClick={() => goTo(page - 1)}>
        <span className="inline-flex rotate-180">
          <ArrowIcon />
        </span>
        Vorige
      </button>
      <span>
        Pagina {page} van {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => goTo(page + 1)}>
        Volgende
        <ArrowIcon />
      </button>
    </nav>
  );
}
