import { useSearchParams } from 'react-router';

import type { AdminParentFilters } from './api';

/**
 * The search on the parents list lives in the URL (`?email=jansen&blocked=true&page=2`), like
 * useActivityFilters: a reload and the back button keep it. Typing in the email field replaces
 * the URL instead of adding a step to the history for every letter.
 */
export function useParentFilters(): [
  AdminParentFilters & { page: number },
  (next: AdminParentFilters, options?: { typing?: boolean }) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams();

  const blocked = searchParams.get('blocked');
  const page = Number(searchParams.get('page'));
  const filters = {
    email: searchParams.get('email') || undefined,
    blocked: blocked === 'true' ? true : blocked === 'false' ? false : undefined,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };

  function setFilters(next: AdminParentFilters, options?: { typing?: boolean }) {
    const params = new URLSearchParams();
    if (next.email) params.set('email', next.email);
    if (next.blocked !== undefined) params.set('blocked', String(next.blocked));
    if (next.page !== undefined && next.page > 1) params.set('page', String(next.page));
    setSearchParams(params, { replace: options?.typing ?? false });
  }

  return [filters, setFilters];
}
