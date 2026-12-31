import { useSearchParams } from 'react-router';

const MONTH_PARAM = 'maand';
const MONTH = /^20\d\d-(0[1-9]|1[0-2])$/;

/**
 * The month the statistics pages show lives in the URL (`?maand=2026-11`), like the filters of the
 * activity list: a reload, the back button and a shared link keep it. Without one (or with a
 * broken one) the pages show the current month, which the Backend picks too.
 */
export function useStatisticsMonth(): [string | undefined, (month: string) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const value = searchParams.get(MONTH_PARAM);
  const month = value && MONTH.test(value) ? value : undefined;

  function setMonth(next: string) {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.set(MONTH_PARAM, next);
        return params;
      },
      // Choosing another month is not a new page for the back button.
      { replace: true },
    );
  }

  return [month, setMonth];
}

/** A link to another statistics page that keeps the chosen month. */
export function withMonth(path: string, month: string | undefined): string {
  return month ? `${path}?${MONTH_PARAM}=${month}` : path;
}
