import type { Pagination } from '../api/types';

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export function PaginationControls({ pagination, onPageChange }: Props) {
  const { page, totalPages, total } = pagination;
  // One page needs no page buttons: every list gets this, not only the activity list. Not when the
  // list is on a later page, though: deleting the last item there leaves "page 2 of 1", and without
  // "Vorige" there would be no way back.
  if (totalPages <= 1 && page <= 1) return null;
  return (
    <div>
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Vorige
      </button>{' '}
      Pagina {page} van {totalPages} ({total} totaal){' '}
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Volgende
      </button>
    </div>
  );
}
