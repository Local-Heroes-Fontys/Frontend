import { Link, Outlet, useNavigate } from 'react-router';

import type { Role } from '../../features/auth/types';
import { useAuth } from '../../features/auth/useAuth';
import { paths } from '../paths';

interface NavLink {
  to: string;
  label: string;
}

const PUBLIC_LINKS: NavLink[] = [
  { to: paths.home, label: 'Home' },
  { to: paths.activities, label: 'Activiteiten' },
  { to: paths.jeugdfonds, label: 'Jeugdfonds' },
];

const ROLE_LINKS: Record<Role, NavLink[]> = {
  parent: [
    { to: paths.children, label: 'Mijn kinderen' },
    { to: paths.myInterests, label: 'Mijn interesses' },
    { to: paths.questionnaire, label: 'Vragenlijst Jeugdfonds' },
    { to: paths.profile, label: 'Profiel' },
  ],
  club_representative: [
    { to: paths.club, label: 'Clubdashboard' },
    { to: paths.clubActivities, label: 'Mijn activiteiten' },
    { to: paths.clubInterests, label: 'Interesse van ouders' },
  ],
  administrator: [
    { to: paths.adminActivities, label: 'Activiteiten beoordelen' },
    { to: paths.adminClubs, label: 'Clubs' },
    { to: paths.adminParents, label: 'Ouders' },
    { to: paths.adminFunds, label: 'Fondsen' },
  ],
};

/** A plain navigation per role around every page. Styling is left to the design team. */
export function AppLayout() {
  const { account, logout } = useAuth();
  const navigate = useNavigate();
  const links = [...PUBLIC_LINKS, ...(account ? ROLE_LINKS[account.role] : [])];

  return (
    <>
      <header>
        <nav>
          <ul>
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
          {account ? (
            <p>
              Ingelogd als {account.email}. <Link to={paths.changePassword}>Wachtwoord wijzigen</Link>{' '}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate(paths.home);
                }}
              >
                Uitloggen
              </button>
            </p>
          ) : (
            <p>
              <Link to={paths.login}>Inloggen</Link> <Link to={paths.signup}>Aanmelden</Link>
            </p>
          )}
        </nav>
      </header>
      <hr />
      <main>
        <Outlet />
      </main>
    </>
  );
}
