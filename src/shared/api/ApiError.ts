import type { FieldIssue } from './types';

/** Any response that is not 2xx. `details` lists the invalid fields of a 400. */
export class ApiError extends Error {
  readonly status: number;
  readonly details: FieldIssue[];

  constructor(status: number, message: string, details: FieldIssue[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }

  /** The message for one form field, e.g. `error.fieldMessage('email')`. */
  fieldMessage(field: string): string | undefined {
    return this.details.find((issue) => issue.field === field)?.message;
  }
}

/**
 * The request got no answer at all: the server is down or unreachable (no internet, wrong
 * VITE_API_BASE_URL, CORS). Kept apart from ApiError, which always has a status from the server.
 */
export class NetworkError extends Error {
  constructor(cause: unknown) {
    super('The server could not be reached', { cause });
    this.name = 'NetworkError';
  }
}

export function isApiError(error: unknown, status?: number): error is ApiError {
  return error instanceof ApiError && (status === undefined || error.status === status);
}
