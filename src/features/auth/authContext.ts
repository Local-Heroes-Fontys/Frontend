import { createContext } from 'react';

import type { Account, Credentials, ParentSignupInput, Role } from './types';

export interface AuthContextValue {
  /** The logged-in account, or null for a visitor. */
  account: Account | null;
  /** True while a stored token is being checked at startup. */
  initializing: boolean;
  login: (role: Role, credentials: Credentials) => Promise<Account>;
  signupParent: (input: ParentSignupInput) => Promise<Account>;
  logout: () => void;
  /** Reads the account again, e.g. after a password change or a profile update. */
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
