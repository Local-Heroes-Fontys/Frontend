import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { getToken, setToken, subscribeToToken } from '../../shared/api/tokenStore';
import { authApi } from './api';
import type { AuthContextValue } from './authContext';
import { AuthContext } from './authContext';
import type { Account } from './types';

/**
 * Who is logged in. The token lives in tokenStore; the account is always read from
 * GET /api/auth/me, so a blocked or deleted account is noticed at the next start.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [initializing, setInitializing] = useState(() => getToken() !== null);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setAccount(null);
      return;
    }
    try {
      setAccount(await authApi.getMe());
    } catch {
      // 401 (expired) already cleared the token in httpClient; 403 (blocked) is cleared here.
      setToken(null);
    }
  }, []);

  // The stored token is checked once at startup. `initializing` already starts true when there is
  // one, so state only changes in the promise callbacks.
  useEffect(() => {
    if (!getToken()) return;
    let active = true;
    authApi
      .getMe()
      .then((me) => active && setAccount(me))
      // 401 (expired) already cleared the token in httpClient; 403 (blocked) is cleared here.
      .catch(() => setToken(null))
      .finally(() => active && setInitializing(false));
    return () => {
      active = false;
    };
  }, []);

  // An expired token anywhere in the app logs the user out here too.
  useEffect(
    () =>
      subscribeToToken((token) => {
        if (token === null) setAccount(null);
      }),
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      account,
      initializing,
      refresh,
      async login(role, credentials) {
        const response = await authApi.login(role, credentials);
        setToken(response.token);
        setAccount(response.account);
        return response.account;
      },
      async signupParent(input) {
        const response = await authApi.signupParent(input);
        setToken(response.token);
        setAccount(response.account);
        return response.account;
      },
      logout() {
        setToken(null);
      },
    }),
    [account, initializing, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
