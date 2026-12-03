import { useCallback, useEffect, useRef, useState } from 'react';

export interface AsyncState<T> {
  /** The last loaded result. Kept while a reload runs, so the page doesn't flicker empty. */
  data: T | undefined;
  error: unknown;
  loading: boolean;
  /** Loads again, e.g. after a change. */
  reload: () => void;
}

interface Settled<T> {
  requestKey: string;
  data?: T;
  error?: unknown;
}

/**
 * Loads data when the component mounts and whenever `key` changes. Put everything the request
 * depends on in the key, e.g. `useAsync(() => listActivities(filters), JSON.stringify(filters))`.
 * A response for an older key is ignored, so a slow old request never overwrites a newer result.
 */
export function useAsync<T>(load: () => Promise<T>, key = ''): AsyncState<T> {
  const [version, setVersion] = useState(0);
  const [settled, setSettled] = useState<Settled<T>>();
  const requestKey = `${key}#${version}`;

  // The latest `load`, without restarting the request every render (callers pass a new arrow).
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let current = true;
    loadRef
      .current()
      .then((data) => current && setSettled({ requestKey, data }))
      .catch((error: unknown) => current && setSettled({ requestKey, error }));
    return () => {
      current = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const isCurrent = settled?.requestKey === requestKey;
  return {
    data: settled?.data,
    error: isCurrent ? settled.error : undefined,
    loading: !isCurrent,
    reload,
  };
}
