import { http } from '../../shared/api/httpClient';
import type { ListResponse, PaginatedResponse } from '../../shared/api/types';
import type { INTEREST_STATUS_LABELS } from '../../shared/lib/labels';
import type { Activity } from '../activities/types';
import type { Child } from '../children/api';

// Mirrors Backend src/types/interests.types.ts.

export type InterestStatus = keyof typeof INTEREST_STATUS_LABELS;

/** An interest as the parent sees it. */
export interface ParentInterest {
  id: number;
  status: InterestStatus;
  createdAt: string;
  activity: Activity;
  child: Child | null;
}

/** An interest as the club sees it: only what it needs to get in touch. */
export interface ClubInterest {
  id: number;
  status: InterestStatus;
  createdAt: string;
  activity: { id: number; name: string };
  parent: { email: string; name: string | null; phone: string | null };
  /** Never the favourite sports: those are personal (Backend docs/interests.md#privacy). */
  child: { name: string | null; birthYear: number; age: number } | null;
}

export interface ClubInterestFilters {
  status?: InterestStatus;
  activityId?: number;
  page?: number;
  /** 1 to 50 (Backend default 20); 1 when only the total is needed (the club dashboard). */
  pageSize?: number;
}

export const interestsApi = {
  // Parent
  listMine: () =>
    http.get<ListResponse<ParentInterest>>('/me/interests').then((response) => response.data),
  /** BPMN "Show interest": the club gets the parent's contact details. 409 when already shown. */
  create: (activityId: number, childId: number | null) =>
    http.post<ParentInterest>('/me/interests', { activityId, childId }),
  withdraw: (id: number) => http.delete(`/me/interests/${id}`),

  // Club representative
  listForClub: (filters: ClubInterestFilters) =>
    http.get<PaginatedResponse<ClubInterest>>('/me/club/interests', { ...filters }),
  updateStatus: (id: number, status: InterestStatus) =>
    http.put<ClubInterest>(`/me/club/interests/${id}/status`, { status }),
};
