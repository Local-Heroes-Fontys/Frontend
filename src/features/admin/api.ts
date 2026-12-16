import { http } from '../../shared/api/httpClient';
import type { PaginatedResponse } from '../../shared/api/types';
import type { Activity, ApprovalStatus } from '../activities/types';
import type { Club, ClubInput } from '../club/api';

// Mirrors Backend src/types/clubs.types.ts and parents.types.ts. Everything here needs an
// administrator token (Backend docs/admin.md).

/** Clubs have no NEEDS_CHANGES; that decision exists only for activities. */
export type ClubApprovalStatus = Exclude<ApprovalStatus, 'NEEDS_CHANGES'>;

export interface NewRepresentativeInput {
  name: string;
  email: string;
  /** Passed on to the representative, who must replace it at the first login. */
  temporaryPassword: string;
}

export const EMPTY_REPRESENTATIVE: NewRepresentativeInput = {
  name: '',
  email: '',
  temporaryPassword: '',
};

export interface Representative {
  id: number;
  name: string;
  email: string;
  mustChangePassword: boolean;
}

export interface CreateClubResponse {
  club: Club;
  representative: Representative;
}

export type ActivityDecision = 'APPROVED' | 'REJECTED' | 'NEEDS_CHANGES';

export interface ActivityReviewInput {
  approvalStatus: ActivityDecision;
  /** Required with NEEDS_CHANGES, optional with REJECTED, must be null with APPROVED. */
  reviewNote: string | null;
  /**
   * The activity's `updatedAt` as the page showed it. The Backend answers 409 when the activity
   * changed since then, so a decision is never about a version the administrator didn't see.
   */
  updatedAt: string;
}

export interface AdminParent {
  id: number;
  email: string;
  createdAt: string;
  blocked: boolean;
}

export interface AdminParentFilters {
  email?: string;
  blocked?: boolean;
  page?: number;
}

/**
 * The page size of the admin's card lists (the review queue, the clubs): four full rows of the
 * three-column grid, where the Backend's default of 20 leaves a half-empty last row.
 */
const CARD_PAGE_SIZE = 12;

export const adminApi = {
  listClubs: (query: { approvalStatus?: ClubApprovalStatus; page?: number }) =>
    http.get<PaginatedResponse<Club>>('/admin/clubs', { ...query, pageSize: CARD_PAGE_SIZE }),
  getClub: (id: number) => http.get<Club>(`/admin/clubs/${id}`),
  /** The club is APPROVED at once and gets its first representative. */
  createClub: (club: ClubInput, representative: NewRepresentativeInput) =>
    http.post<CreateClubResponse>('/admin/clubs', { club, representative }),
  addRepresentative: (clubId: number, input: NewRepresentativeInput) =>
    http.post<Representative>(`/admin/clubs/${clubId}/representatives`, input),
  setClubBlocked: (id: number, blocked: boolean) =>
    http.put<Club>(`/admin/clubs/${id}/blocked`, { blocked }),

  listActivities: (query: { approvalStatus?: ApprovalStatus; page?: number }) =>
    http.get<PaginatedResponse<Activity>>('/admin/activities', {
      ...query,
      pageSize: CARD_PAGE_SIZE,
    }),
  getActivity: (id: number) => http.get<Activity>(`/admin/activities/${id}`),
  reviewActivity: (id: number, input: ActivityReviewInput) =>
    http.put<Activity>(`/admin/activities/${id}/approval-status`, input),

  listParents: (filters: AdminParentFilters) =>
    http.get<PaginatedResponse<AdminParent>>('/admin/parents', { ...filters }),
  setParentBlocked: (id: number, blocked: boolean) =>
    http.put<AdminParent>(`/admin/parents/${id}/blocked`, { blocked }),
};
