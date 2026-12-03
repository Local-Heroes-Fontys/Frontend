import { useContext } from 'react';

import type { AuthContextValue } from './authContext';
import { AuthContext } from './authContext';
import type { Account, Role } from './types';

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}

/** The logged-in account of this role, or null. Narrows the type, e.g. to a ParentAccount. */
export function useAccountOfRole<R extends Role>(role: R): Extract<Account, { role: R }> | null {
  const { account } = useAuth();
  return account?.role === role ? (account as Extract<Account, { role: R }>) : null;
}
