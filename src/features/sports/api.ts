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
  // Administrators only. Deleting a sport that activities use gives 409.
  create: (name: string) => http.post<Sport>('/admin/sports', { name }),
  rename: (id: number, name: string) => http.put<Sport>(`/admin/sports/${id}`, { name }),
  remove: (id: number) => http.delete(`/admin/sports/${id}`),
};

/** The sports (managed by administrators), for filters and forms. */
export function useSports() {
  return useAsync(sportsApi.list, 'sports');
}
