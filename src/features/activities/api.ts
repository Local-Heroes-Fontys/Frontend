import { http } from '../../shared/api/httpClient';
import type { PaginatedResponse } from '../../shared/api/types';
import type {
  Activity,
  ActivityFilters,
  ActivityInput,
  ActivityList,
  ApprovalStatus,
} from './types';

export const activitiesApi = {
  /** Without a login only a preview (2 items) comes back; see ActivityList.preview. */
  list: (filters: ActivityFilters) => http.get<ActivityList>('/activities', { ...filters }),
  /** Needs a login (any role). */
  get: (id: number) => http.get<Activity>(`/activities/${id}`),
  create: (input: ActivityInput) => http.post<Activity>('/activities', input),
  update: (id: number, input: ActivityInput) => http.put<Activity>(`/activities/${id}`, input),
  remove: (id: number) => http.delete(`/activities/${id}`),
  /** The representative's own club: every status, with the review note. */
  listOwn: (query: { approvalStatus?: ApprovalStatus; page?: number; pageSize?: number }) =>
    http.get<PaginatedResponse<Activity>>('/me/club/activities', query),
};
