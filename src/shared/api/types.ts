// Shapes the Backend uses for every feature (see Backend docs/architecture.md).

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** A simple list: `{ data: [...] }`. */
export interface ListResponse<T> {
  data: T[];
}

/** A paginated list: `{ data: [...], pagination }`. */
export interface PaginatedResponse<T> extends ListResponse<T> {
  pagination: Pagination;
}

/** One invalid field of a 400 response, e.g. `{ field: "birthMonth", message: "..." }`. */
export interface FieldIssue {
  field: string;
  message: string;
}

/** The body of every error response: `{ error: { message, details? } }`. */
export interface ApiErrorBody {
  error: { message: string; details?: FieldIssue[] };
}
