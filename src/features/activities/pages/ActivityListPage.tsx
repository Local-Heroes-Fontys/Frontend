import { Link } from 'react-router';

import { paths, withRedirect } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { useAccountOfRole } from '../../auth/useAuth';
import { childrenApi } from '../../children/api';
import { useSports } from '../../sports/api';
import { activitiesApi } from '../api';
import { ActivityFiltersForm } from '../components/ActivityFiltersForm';
import type { Activity, ActivityList } from '../types';
import { useActivityFilters } from '../useActivityFilters';

/**
 * BPMN process 1, "Explore activities". A visitor gets a preview from the Backend (the first two;
 * the rest is only counted) and sees the rest as locked rows with "Sign up to see more". A logged-in
 * parent sees everything and can filter for one of their children.
 */
export function ActivityListPage() {
  const parent = useAccountOfRole('parent');
  const [filters, setFilters] = useActivityFilters();
  const sports = useSports();
  const children = useAsync(
    () => (parent ? childrenApi.list() : Promise.resolve([])),
    `children-${parent?.id ?? 'visitor'}`,
  );
  const activities = useAsync(() => activitiesApi.list(filters), JSON.stringify(filters));

  return (
    <section>
      <h1>Activiteiten</h1>
      <ActivityFiltersForm
        filters={filters}
        sports={sports.data ?? []}
        childList={children.data}
        onChange={setFilters}
      />
      <AsyncContent state={activities}>
        {(list) => (
          <ActivityResults
            list={list}
            onPageChange={(page) => setFilters({ ...filters, page })}
          />
        )}
      </AsyncContent>
    </section>
  );
}

function ActivityResults({
  list,
  onPageChange,
}: {
  list: ActivityList;
  onPageChange: (page: number) => void;
}) {
  const hidden = list.pagination.total - list.data.length;
  if (list.pagination.total === 0) return <p>Geen activiteiten gevonden.</p>;

  return (
    <>
      <ul>
        {list.data.map((activity) => (
          <ActivityRow key={activity.id} activity={activity} />
        ))}
        {/* The design team shows these as blurred cards. The Backend sends no data for them. */}
        {list.preview &&
          Array.from({ length: hidden }, (_, index) => (
            <li key={`locked-${index}`} aria-hidden>
              [verborgen activiteit]
            </li>
          ))}
      </ul>
      {list.preview ? (
        hidden > 0 && (
          <p>
            Nog {hidden} activiteiten.{' '}
            <Link to={withRedirect(paths.signup, paths.activities)}>Meld je aan om meer te zien</Link>
          </p>
        )
      ) : (
        <PaginationControls pagination={list.pagination} onPageChange={onPageChange} />
      )}
    </>
  );
}

function ActivityRow({ activity }: { activity: Activity }) {
  return (
    <li>
      {/* "Click an activity for details": a visitor gets the sign-up prompt on the detail page. */}
      <Link to={paths.activity(activity.id)}>{activity.name}</Link> ({activity.sport.name},{' '}
      {activity.minAge}-{activity.maxAge} jaar, {activity.club.name})
    </li>
  );
}
