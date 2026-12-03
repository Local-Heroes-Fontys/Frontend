import type { ReactNode } from 'react';

import type { AsyncState } from '../hooks/useAsync';
import { ErrorMessage } from './ErrorMessage';

interface Props<T> {
  state: AsyncState<T>;
  children: (data: T) => ReactNode;
}

/** Loading, error and the loaded data, handled the same way on every page. */
export function AsyncContent<T>({ state, children }: Props<T>) {
  if (state.error) return <ErrorMessage error={state.error} />;
  if (state.data === undefined) return <p>Laden...</p>;
  return <>{children(state.data)}</>;
}
