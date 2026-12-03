import { useSearchParams } from 'react-router';

import { toOptionalNumber } from '../../shared/lib/forms';
import type { ActivityFilters } from './types';

const KEYS = ['sportId', 'clubId', 'age', 'childId', 'page'] as const;

/**
 * The list filters live in the URL (`?sportId=2&childId=3`), so a filtered list can be shared,
 * survives a reload and works with the back button.
 */
export function useActivityFilters(): [ActivityFilters, (filters: ActivityFilters) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: ActivityFilters = {};
  for (const key of KEYS) {
    const value = toOptionalNumber(searchParams.get(key) ?? '');
    if (value !== undefined && !Number.isNaN(value)) filters[key] = value;
  }

  function setFilters(next: ActivityFilters) {
    const params = new URLSearchParams();
    for (const key of KEYS) {
      const value = next[key];
      if (value !== undefined) params.set(key, String(value));
    }
    setSearchParams(params);
  }

  return [filters, setFilters];
}
