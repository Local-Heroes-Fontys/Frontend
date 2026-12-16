import { useState } from 'react';

export interface SubmitState<A extends unknown[], R> {
  submit: (...args: A) => Promise<R | undefined>;
  submitting: boolean;
  /** The error of the last attempt, cleared when a new attempt starts. */
  error: unknown;
  /** Clears the error, e.g. when the user moves on to another step of the form. */
  reset: () => void;
}

/**
 * Wraps an action that changes something (a form submit, a delete button). Keeps track of
 * "busy" and of the last error, so every form handles them the same way. Returns undefined when
 * the action failed; the error is then in `error`.
 */
export function useSubmit<A extends unknown[], R>(
  action: (...args: A) => Promise<R>,
): SubmitState<A, R> {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>();

  async function submit(...args: A): Promise<R | undefined> {
    setSubmitting(true);
    setError(undefined);
    try {
      return await action(...args);
    } catch (err) {
      setError(err);
      return undefined;
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setError(undefined);
  }

  return { submit, submitting, error, reset };
}
