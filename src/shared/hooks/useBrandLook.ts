import { useMatches } from 'react-router';

/** The route `handle` that gives a page the brand look (see `BRAND` in `app/router.tsx`). */
export interface BrandHandle {
  brand: true;
}

function isBrandHandle(handle: unknown): handle is BrandHandle {
  return (
    typeof handle === 'object' && handle !== null && 'brand' in handle && handle.brand === true
  );
}

/**
 * True on the pages that already have the brand design (the parent's pages); false on the pages
 * that still use the grey skeleton (the club's dashboard and interests). Shared components use it to pick their look,
 * so a page itself never needs to know.
 */
export function useBrandLook(): boolean {
  return useMatches().some((match) => isBrandHandle(match.handle));
}
