import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';

import type { Account, Role } from '../../features/auth/types';
import { useAuth } from '../../features/auth/useAuth';
import { ArrowLink } from '../../shared/ui/ArrowLink';
import { Wordmark } from '../../shared/ui/Wordmark';
import { paths } from '../paths';

interface NavItem {
  to: string;
  label: string;
}

// The four links from the homepage design. "Hoe werkt het?" is a section on the home page.
const PUBLIC_LINKS: NavItem[] = [
  { to: paths.home, label: 'Home' },
  { to: paths.activities, label: 'Activiteiten' },
  { to: paths.jeugdfonds, label: 'Financiële hulp' },
  { to: paths.howItWorks, label: 'Hoe werkt het?' },
];

const ROLE_LINKS: Record<Role, NavItem[]> = {
  parent: [
    { to: paths.profile, label: 'Mijn profiel' },
    { to: paths.myInterests, label: 'Mijn interesses' },
    { to: paths.questionnaire, label: 'Jeugdfonds-check' },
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
    { to: paths.adminStatistics, label: 'Statistieken' },
  ],
};

const ROLE_NAMES: Record<Role, string> = {
  parent: 'Ouder',
  club_representative: 'Club',
  administrator: 'Beheerder',
};

/**
 * The white top bar from the homepage design, on every page: wordmark and the public links; for a
 * visitor also "Inloggen" and the "Maak een gratis account" button. A logged-in account gets a
 * second bar with the links for its role and, on the right, the account (email, password, log
 * out). Below 1024 px the links fold into a menu, so nothing overflows on a phone.
 *
 * `landing` keeps the temporary skeleton styles (skeleton.css) off the header; `print:hidden` keeps
 * it off paper, so a printed statistics report (PDF) shows only the report.
 */
export function SiteHeader() {
  const { account, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // The menu remembers the location it was opened on, so any navigation closes it: a link in the
  // menu, logging out, or the browser's back button.
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null);
  const menuOpen = menuOpenedAt === location.key;

  function handleLogout() {
    logout();
    navigate(paths.home);
  }

  return (
    <header className="landing sticky top-0 z-20 border-b border-surface bg-white print:hidden">
      <div className="page-container flex h-20 items-center justify-between gap-6 lg:h-[102px]">
        <Link
          to={paths.home}
          aria-label="Local Heroes, naar de homepage"
          className={`rounded focus-ring`}
        >
          <Wordmark variant="header" />
        </Link>

        <nav aria-label="Hoofdmenu" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-10">
            {PUBLIC_LINKS.map((item) => (
              <li key={item.to}>
                <HeaderLink item={item} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          {/* A logged-in account is shown in the bar below, so the top bar fits at 1024 px. No
              "Activiteiten" button: it is in the menu already. The button is the one thing a
              visitor can't do yet. */}
          {!account && (
            <>
              <NavLink to={paths.login} className={headerLinkClass}>
                Inloggen
              </NavLink>
              <ArrowLink to={paths.signup}>Maak een gratis account</ArrowLink>
            </>
          )}
        </div>

        <button
          type="button"
          className={`flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold text-brand lg:hidden focus-ring`}
          aria-expanded={menuOpen}
          aria-controls="mobiel-menu"
          onClick={() => setMenuOpenedAt(menuOpen ? null : location.key)}
        >
          {menuOpen ? 'Sluiten' : 'Menu'}
          <MenuIcon open={menuOpen} />
        </button>
      </div>

      {menuOpen && (
        <div id="mobiel-menu" className="border-t border-surface bg-white lg:hidden">
          <nav aria-label="Hoofdmenu" className="page-container flex flex-col gap-1 py-4">
            {PUBLIC_LINKS.map((item) => (
              <HeaderLink key={item.to} item={item} block />
            ))}
            {account ? (
              <div className="mt-3 border-t border-surface pt-3">
                <AccountMenu account={account} onLogout={handleLogout} block />
              </div>
            ) : (
              <>
                <NavLink to={paths.login} className={(state) => headerLinkClass(state, true)}>
                  Inloggen
                </NavLink>
                <div className="mt-3">
                  <ArrowLink to={paths.signup} fullWidth>
                    Maak een gratis account
                  </ArrowLink>
                </div>
              </>
            )}
          </nav>
        </div>
      )}

      {account && (
        <div className="bg-surface" data-role-bar>
          <nav
            aria-label={`Menu voor ${ROLE_NAMES[account.role].toLowerCase()}`}
            className="page-container flex items-center justify-between gap-6 py-2"
          >
            <ul className="flex flex-wrap gap-x-6 gap-y-1 lg:shrink-0 lg:flex-nowrap lg:whitespace-nowrap">
              {ROLE_LINKS[account.role].map((item) => (
                <li key={item.to}>
                  <HeaderLink item={item} />
                </li>
              ))}
            </ul>
            <div className="hidden min-w-0 lg:block">
              <AccountMenu account={account} onLogout={handleLogout} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

/** The current page is underlined in orange, so you always see where you are. */
function headerLinkClass({ isActive }: { isActive: boolean }, block = false) {
  const layout = block ? 'flex min-h-11 items-center px-1' : 'inline-flex min-h-11 items-center';
  const active = isActive
    ? 'underline decoration-accent decoration-[3px] underline-offset-8'
    : 'hover:underline hover:underline-offset-8';
  return `${layout} ${active} rounded text-base font-medium whitespace-nowrap text-brand focus-ring`;
}

function HeaderLink({ item, block = false }: { item: NavItem; block?: boolean }) {
  // A section link ("/#...") is never shown as the current page.
  if (item.to.includes('#')) {
    return (
      <Link to={item.to} className={headerLinkClass({ isActive: false }, block)}>
        {item.label}
      </Link>
    );
  }
  return (
    <NavLink
      to={item.to}
      // `end` on Home and the club dashboard, so "/" and "/club" aren't marked active on every page
      // below them (e.g. "/club/activiteiten").
      end={item.to === paths.home || item.to === paths.club}
      className={(state) => headerLinkClass(state, block)}
    >
      {item.label}
    </NavLink>
  );
}

function AccountMenu({
  account,
  onLogout,
  block = false,
}: {
  account: Account;
  onLogout: () => void;
  block?: boolean;
}) {
  return (
    <div className={block ? 'flex flex-col gap-1' : 'flex min-w-0 items-center gap-5'}>
      <span
        // In the bar the email only fits from 1280 px; the phone menu always shows it.
        className={`text-sm text-body ${block ? 'px-1' : 'hidden min-w-0 truncate xl:block'}`}
        title={account.email}
      >
        {ROLE_NAMES[account.role]}: {account.email}
      </span>
      <NavLink to={paths.changePassword} className={(state) => headerLinkClass(state, block)}>
        Wachtwoord
      </NavLink>
      <button
        type="button"
        onClick={onLogout}
        className={`${block ? 'flex px-1' : 'inline-flex'} min-h-11 items-center rounded text-base font-medium text-brand hover:underline hover:underline-offset-8 focus-ring`}
      >
        Uitloggen
      </button>
    </div>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      <path
        d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
