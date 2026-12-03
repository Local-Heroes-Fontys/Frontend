import { isApiError } from '../api/ApiError';

/** The Backend's message for one field of a failed submit, for `<TextField error={...} />`. */
export function fieldError(error: unknown, field: string): string | undefined {
  return isApiError(error) ? error.fieldMessage(field) : undefined;
}

/** An optional text input: blank means "not shared", which the Backend stores as null. */
export function blankToNull(value: string): string | null {
  return value.trim() === '' ? null : value;
}

/** A number input: blank stays undefined, so a filter is left out. */
export function toOptionalNumber(value: string): number | undefined {
  return value === '' ? undefined : Number(value);
}
