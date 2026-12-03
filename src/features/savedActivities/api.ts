import { http } from '../../shared/api/httpClient';
import type { ListResponse } from '../../shared/api/types';
import type { Activity } from '../activities/types';

export interface SavedActivity {
  savedAt: string;
  activity: Activity;
}

const base = (childId: number) => `/me/children/${childId}/saved-activities`;

export const savedActivitiesApi = {
  /** Only activities parents may see; one that is being reviewed again comes back after approval. */
  list: (childId: number) =>
    http.get<ListResponse<SavedActivity>>(base(childId)).then((response) => response.data),
  /** Idempotent: saving twice keeps one entry. */
  save: (childId: number, activityId: number) =>
    http.put<SavedActivity>(`${base(childId)}/${activityId}`),
  remove: (childId: number, activityId: number) => http.delete(`${base(childId)}/${activityId}`),
};
