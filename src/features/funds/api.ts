import { http } from '../../shared/api/httpClient';
import type { ListResponse } from '../../shared/api/types';
import type { FUND_APPLICANT_LABELS } from '../../shared/lib/labels';

// Mirrors Backend src/types/funds.types.ts.

export type FundApplicant = keyof typeof FUND_APPLICANT_LABELS;

export interface FundInput {
  name: string;
  description: string;
  applicant: FundApplicant;
  /** http(s) only. */
  applicationLink: string;
}

export interface Fund extends FundInput {
  id: number;
}

export const fundsApi = {
  list: () => http.get<ListResponse<Fund>>('/funds').then((response) => response.data),
  // Administrators only.
  create: (input: FundInput) => http.post<Fund>('/admin/funds', input),
  update: (id: number, input: FundInput) => http.put<Fund>(`/admin/funds/${id}`, input),
  remove: (id: number) => http.delete(`/admin/funds/${id}`),
};
