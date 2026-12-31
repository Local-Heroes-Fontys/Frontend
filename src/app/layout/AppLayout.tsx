import { Outlet, useMatch } from 'react-router';

import { useVisitTracking } from '../../features/statistics/useRecordStatistic';
import { useBrandLook } from '../../shared/hooks/useBrandLook';
import { paths } from '../paths';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/**
 * The frame around every page: the brand header (with the role links of the logged-in account),
 * the page, and the brand footer.
 * - The home page is full width, because its sections have their own background colours.
 * - Pages marked `BRAND` in the router (every page but the home) get the brand look from
 *   `brand.css`.
 * - A route without the mark falls back to the grey skeleton look from `skeleton.css`.
 * It also counts the visits of visitors and parents for the admin statistics (no one is named).
 */
export function AppLayout() {
  const isHome = useMatch({ path: paths.home, end: true }) !== null;
  const isBrand = useBrandLook();
  useVisitTracking();

  if (isBrand) {
    return (
      <div className="brand flex min-h-screen flex-col bg-white text-body">
        <SiteHeader />
        <main className="page-container w-full flex-1 pt-10 pb-16 lg:pt-14 lg:pb-20">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    );
  }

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
