import { useState } from 'react';
import { Link, useLocation } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { Panel } from '../../../shared/ui/Panel';
import { SignupDialog } from '../../auth/SignupDialog';
import { useAccountOfRole, useAuth } from '../../auth/useAuth';
import { childrenApi } from '../../children/api';
import { useSports } from '../../sports/api';
import type { StatisticEvent } from '../../statistics/api';
import { FROM_RESULTS, useRecordOnShow } from '../../statistics/useRecordStatistic';
import { activitiesApi } from '../api';
import { ActivityCard } from '../components/ActivityCard';
import { ActivityCardList } from '../components/ActivityCardList';
import { ActivityFiltersForm } from '../components/ActivityFiltersForm';
import type { Activity, ActivityFilters, ActivityList } from '../types';
import { useActivityFilters } from '../useActivityFilters';

/**
 * BPMN process 1, "Explore activities". A visitor gets a preview from the Backend (the first two;
 * the rest is only counted), shown as blurred rows. Clicking an activity or "See more" opens the
 * pop-up "Please sign up first", which returns here afterwards. A logged-in account sees
 * everything; a parent can filter for one of their children.
 */
export function ActivityListPage() {
  const { account } = useAuth();
  const parent = useAccountOfRole('parent');
  const location = useLocation();
  const [filters, setFilters] = useActivityFilters();
  const [askToSignUp, setAskToSignUp] = useState(false);
  const sports = useSports();
  const children = useAsync(
    () => (parent ? childrenApi.list() : Promise.resolve([])),
    `children-${parent?.id ?? 'visitor'}`,
  );
  const activities = useAsync(() => activitiesApi.list(filters), JSON.stringify(filters));
  // For the admin statistics: the search and the activities shown, once the list for these filters
  // has loaded (`data` still holds the old list while a new one loads).
  const loaded = activities.loading ? undefined : activities.data;
  const { page: _page, ...searchFilters } = filters;
  useRecordOnShow(loaded ? searchEvent(filters, loaded) : null, JSON.stringify(searchFilters));
  useRecordOnShow(
    loaded && loaded.data.length > 0
      ? { type: 'LISTING_IMPRESSION', activityIds: loaded.data.map((activity) => activity.id) }
      : null,
    JSON.stringify(filters),
  );

  return (
    <section>
      <h1>Activiteiten</h1>
      <p>
        Zoek een sport die past bij je kind. Je ziet voor welke leeftijd een activiteit is, waar en
        wanneer het is en wat het kost.
      </p>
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
            // A visitor's clicks open the pop-up instead of the details.
            onLockedClick={account ? undefined : () => setAskToSignUp(true)}
            onPageChange={(page) => setFilters({ ...filters, page })}
          />
        )}
      </AsyncContent>
      <SignupDialog
        open={askToSignUp}
        onClose={() => setAskToSignUp(false)}
        back={location.pathname + location.search}
        message="Een account is gratis. Daarna zie je alle activiteiten en hun details."
      />
    </section>
  );
}

/**
 * A search for the statistics: a sport, an age or a child in the filter (the Backend stores the
 * child's age, never the child). Another page of the same filters is not a new search, and a list
 * filtered on a club is not a search for a sport.
 */
function searchEvent(filters: ActivityFilters, list: ActivityList): StatisticEvent | null {
  const { sportId, age, childId, clubId } = filters;
  if (clubId !== undefined) return null;
  if (sportId === undefined && age === undefined && childId === undefined) return null;
  return { type: 'SEARCH', sportId, age, childId, resultCount: list.pagination.total };
}

interface ResultsProps {
  list: ActivityList;
  /** Set for a visitor: what happens when they click an activity or "See more". */
  onLockedClick?: () => void;
  onPageChange: (page: number) => void;
}

function ActivityResults({ list, onLockedClick, onPageChange }: ResultsProps) {
  const { total } = list.pagination;
  const hidden = total - list.data.length;
  if (total === 0) return <p>Geen activiteiten gevonden. Probeer een ander filter.</p>;

  return (
    <>
      <p>
        <strong>
          {total} {total === 1 ? 'activiteit' : 'activiteiten'}
        </strong>{' '}
        gevonden
      </p>
      <ActivityCardList>
        {list.data.map((activity) => (
          <ActivityRow key={activity.id} activity={activity} onLockedClick={onLockedClick} />
        ))}
        {/* "The rest blurred": the Backend sends no data for them, so these are placeholders. */}
        {list.preview &&
          Array.from({ length: hidden }, (_, index) => (
            <li key={`locked-${index}`} aria-hidden className="blur-sm select-none">
              <p>Sport · leeftijd</p>
              <h3>Verborgen activiteit</h3>
              <p>Club, waar en wanneer</p>
              <p>Kosten</p>
            </li>
          ))}
      </ActivityCardList>
      {list.preview ? (
        hidden > 0 && (
          <Panel
            tone="brand"
            action={
              <button type="button" className="button-primary" onClick={onLockedClick}>
                Bekijk alle activiteiten
              </button>
            }
          >
            <p>
              <strong>
                {hidden === 1 ? 'Er is nog 1 activiteit.' : `Er zijn nog ${hidden} activiteiten.`}
              </strong>{' '}
              Met een gratis account zie je alles.
            </p>
          </Panel>
        )
      ) : (
        <PaginationControls pagination={list.pagination} onPageChange={onPageChange} />
      )}
    </>
  );
}

function ActivityRow({
  activity,
  onLockedClick,
}: {
  activity: Activity;
  onLockedClick?: () => void;
}) {
  const title = onLockedClick ? (
    // A visitor sees the name, but the details need an account: this opens the pop-up.
    <button type="button" onClick={onLockedClick}>
      {activity.name}
    </button>
  ) : (
    <Link to={paths.activity(activity.id)} state={FROM_RESULTS}>
      {activity.name}
    </Link>
  );
  return <ActivityCard activity={activity} title={title} />;
}
