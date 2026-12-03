import { Link, NavLink, Outlet, useNavigate } from 'react-router';

import type { Role } from '../../features/auth/types';
import { useAuth } from '../../features/auth/useAuth';
import { paths } from '../paths';
import './skeleton.css';

interface NavItem {
  to: string;
  label: string;
}

const PUBLIC_LINKS: NavItem[] = [
  { to: paths.home, label: 'Home' },
  { to: paths.activities, label: 'Activiteiten' },
  { to: paths.jeugdfonds, label: 'Jeugdfonds' },
];

const ROLE_LINKS: Record<Role, NavItem[]> = {
  parent: [
    { to: paths.profile, label: 'Mijn profiel en kinderen' },
    { to: paths.myInterests, label: 'Mijn interesses' },
    { to: paths.questionnaire, label: 'Vragenlijst Jeugdfonds' },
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
    { to: paths.adminSports, label: 'Sporten' },
    { to: paths.adminFunds, label: 'Fondsen' },
  ],
};

const ROLE_NAMES: Record<Role, string> = {
  parent: 'Ouder',
  club_representative: 'Club',
  administrator: 'Beheerder',
};

/**
 * The frame around every page: a top bar with the public links, the links for the logged-in role
 * and the account. Structure only (greys, no brand colours): the design team restyles it.
 */
export function AppLayout() {
  const { account, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="skeleton min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 border-b border-gray-300 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <Link to={paths.home} className="font-bold">
            Local Heroes
          </Link>
          <NavGroup items={PUBLIC_LINKS} />
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {account ? (
              <>
                <span>
                  {ROLE_NAMES[account.role]}: {account.email}
                </span>
                <NavLink to={paths.changePassword} className={navLinkClass}>
                  Wachtwoord
                </NavLink>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate(paths.home);
                  }}
                >
                  Uitloggen
                </button>
              </>
            ) : (
              <>
                <NavLink to={paths.login} className={navLinkClass}>
                  Inloggen
                </NavLink>
                <NavLink to={paths.signup} className={navLinkClass}>
                  Aanmelden
                </NavLink>
              </>
            )}
          </div>
        </div>
        {account && (
          <div className="border-t border-gray-200 bg-gray-100">
            <div className="mx-auto max-w-5xl px-4 py-2">
              <NavGroup items={ROLE_LINKS[account.role]} />
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

/** The current page is bold and underlined, so you always see where you are. */
function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'font-bold underline' : 'hover:underline';
}

function NavGroup({ items }: { items: NavItem[] }) {
  return (
    <nav className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((item) => (
        // `end` on Home, so "/" isn't marked active on every page.
        <NavLink key={item.to} to={item.to} end={item.to === paths.home} className={navLinkClass}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
