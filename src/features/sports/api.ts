import { http } from '../../shared/api/httpClient';
import type { ListResponse } from '../../shared/api/types';
import { useAsync } from '../../shared/hooks/useAsync';

export interface Sport {
  id: number;
  /** Dutch, e.g. "Voetbal". */
  name: string;
}

export const sportsApi = {
  list: () => http.get<ListResponse<Sport>>('/sports').then((response) => response.data),
};

/** The fixed list of sports, for filters and forms. */
export function useSports() {
  return useAsync(sportsApi.list, 'sports');
}
