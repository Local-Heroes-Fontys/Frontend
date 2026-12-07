import { Outlet, useMatch } from 'react-router';

import { useBrandLook } from '../../shared/hooks/useBrandLook';
import { paths } from '../paths';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import './brand.css';
import './skeleton.css';

/**
 * The frame around every page: the brand header (with the role links of the logged-in account),
 * the page, and the brand footer.
 * - The home page is full width, because its sections have their own background colours.
 * - Pages marked `BRAND` in the router (the parent's pages) get the brand look from `brand.css`.
 * - Every other page (club, admin) keeps the grey skeleton look from `skeleton.css` for now.
 */
export function AppLayout() {
  const isHome = useMatch({ path: paths.home, end: true }) !== null;
  const isBrand = useBrandLook();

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
