import { Outlet, useMatch } from 'react-router';

import { paths } from '../paths';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import './skeleton.css';

/**
 * The frame around every page: the brand header (with the role links of the logged-in account),
 * the page, and the brand footer. The home page is full width, because its sections have their own
 * background colours; every other page sits in the narrow skeleton column for now.
 */
export function AppLayout() {
  const isHome = useMatch({ path: paths.home, end: true }) !== null;

  return (
    <div className="skeleton flex min-h-screen flex-col bg-gray-50 text-gray-900">
      <SiteHeader />
      <main className={isHome ? 'flex-1 bg-white' : 'mx-auto w-full max-w-5xl flex-1 px-4 py-6'}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
