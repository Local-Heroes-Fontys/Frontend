import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

import { paths } from '../../app/paths';
import { SignupPrompt } from './SignupPrompt';
import type { Role } from './types';
import { useAuth } from './useAuth';

interface Props {
  roles: Role[];
  children: ReactNode;
}

/**
 * Shows the page only to the given roles. A visitor is asked to log in or sign up (BPMN: "Show
 * the pop-up 'Please sign up first'"), and comes back here afterwards. A representative with a
 * temporary password is sent to change it first, as the Backend refuses everything else anyway.
 * This only decides what to show: the Backend checks every request itself.
 */
export function RequireRole({ roles, children }: Props) {
  const { account, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <p>Laden...</p>;
  if (!account) return <SignupPrompt />;
  if (account.role === 'club_representative' && account.mustChangePassword) {
    return <Navigate to={paths.changePassword} state={{ from: location.pathname }} replace />;
  }
  if (!roles.includes(account.role)) {
    return <p>Deze pagina is niet voor jouw account.</p>;
  }
  return <>{children}</>;
}
