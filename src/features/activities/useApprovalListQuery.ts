import { useSearchParams } from 'react-router';

import { APPROVAL_STATUS_LABELS } from '../../shared/lib/labels';
import type { ApprovalStatus } from './types';

export interface ApprovalListQuery {
  /** Undefined: every status ("Alle"). */
  approvalStatus?: ApprovalStatus;
  page: number;
}

// "Alle" in the URL, for a list whose default is a status (the admin's queue opens on PENDING).
const ALL = 'ALL';

function isApprovalStatus(value: string): value is ApprovalStatus {
  return Object.hasOwn(APPROVAL_STATUS_LABELS, value);
}

/**
 * The status filter and page of a list of activities by review status (the admin's review queue,
 * the club's own activities) live in the URL (`?status=NEEDS_CHANGES&page=2`), like
 * useActivityFilters: a reload, the back button and "Terug naar de lijst" keep them. Without a
 * `status` the list shows `defaultStatus`.
 */
export function useApprovalListQuery(
  defaultStatus?: ApprovalStatus,
): [ApprovalListQuery, (next: ApprovalListQuery) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status');
  const page = Number(searchParams.get('page'));
  const query: ApprovalListQuery = {
    approvalStatus: status === null ? defaultStatus : isApprovalStatus(status) ? status : undefined,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };

  function setQuery(next: ApprovalListQuery) {
    const params = new URLSearchParams();
    if (next.approvalStatus !== defaultStatus) params.set('status', next.approvalStatus ?? ALL);
    if (next.page > 1) params.set('page', String(next.page));
    setSearchParams(params);
  }

  return [query, setQuery];
}
