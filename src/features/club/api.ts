import { http } from '../../shared/api/httpClient';
import type { ApprovalStatus } from '../activities/types';

// Mirrors Backend src/types/clubs.types.ts.

/** The details a club fills in. null = the club chose not to share it. */
export interface ClubInput {
  name: string;
  description: string | null;
  address: string;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
}

export interface Club extends ClubInput {
  id: number;
  approvalStatus: ApprovalStatus;
  blocked: boolean;
}

export const clubApi = {
  getOwn: () => http.get<Club>('/me/club'),
  /** No review needed: the change is visible at once. */
  updateOwn: (input: ClubInput) => http.put<Club>('/me/club', input),
};
