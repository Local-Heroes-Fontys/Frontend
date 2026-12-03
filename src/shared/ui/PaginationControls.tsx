import type { Pagination } from '../api/types';

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export function PaginationControls({ pagination, onPageChange }: Props) {
  const { page, totalPages, total } = pagination;
  return (
    <div>
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Vorige
      </button>{' '}
      Pagina {page} van {Math.max(totalPages, 1)} ({total} totaal){' '}
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Volgende
      </button>
    </div>
  );
}
