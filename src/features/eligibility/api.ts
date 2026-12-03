import { http } from '../../shared/api/httpClient';
import type { ListResponse } from '../../shared/api/types';
import type { Fund } from '../funds/api';

// Mirrors Backend src/types/eligibility.types.ts. The questions come from the Backend, so the
// frontend never hard-codes them (they are placeholders until the real criteria are known).

export interface EligibilityQuestion {
  id: string;
  question: string;
}

export interface EligibilityResult {
  eligible: boolean;
  unmetQuestionIds: string[];
  message: string;
  funds: Fund[];
}

export const eligibilityApi = {
  questions: () =>
    http
      .get<ListResponse<EligibilityQuestion>>('/eligibility-questionnaire')
      .then((response) => response.data),
  /** Nothing is stored by the Backend: the answers only produce this result. */
  check: (answers: Record<string, boolean>) =>
    http.post<EligibilityResult>('/eligibility-questionnaire', { answers }),
};
