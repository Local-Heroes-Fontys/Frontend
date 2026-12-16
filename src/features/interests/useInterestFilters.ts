import { useSearchParams } from 'react-router';

import { INTEREST_STATUS_LABELS } from '../../shared/lib/labels';
import type { InterestStatus } from './api';

export interface InterestListQuery {
  /** Undefined: every status ("Alle"). */
  status?: InterestStatus;
  page: number;
}

function isInterestStatus(value: string): value is InterestStatus {
  return Object.hasOwn(INTEREST_STATUS_LABELS, value);
}

/**
 * The status filter and page of the club's interests live in the URL (`?status=NEW&page=2`), like
 * useApprovalListQuery: a reload and the back button keep them.
 */
export function useInterestFilters(): [InterestListQuery, (next: InterestListQuery) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status') ?? '';
  const page = Number(searchParams.get('page'));
  const query: InterestListQuery = {
    status: isInterestStatus(status) ? status : undefined,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };

  function setQuery(next: InterestListQuery) {
    const params = new URLSearchParams();
    if (next.status) params.set('status', next.status);
    if (next.page > 1) params.set('page', String(next.page));
    setSearchParams(params);
  }

  return [query, setQuery];
}
