import { useState } from 'react';
import { Link, useLocation } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { SignupDialog } from '../../auth/SignupDialog';
import { useAccountOfRole, useAuth } from '../../auth/useAuth';
import { childrenApi } from '../../children/api';
import { useSports } from '../../sports/api';
import { activitiesApi } from '../api';
import { ActivityFiltersForm } from '../components/ActivityFiltersForm';
import type { Activity, ActivityList } from '../types';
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
        message="Maak een gratis account aan om alle activiteiten en de details te zien."
      />
    </section>
  );
}

interface ResultsProps {
  list: ActivityList;
  /** Set for a visitor: what happens when they click an activity or "See more". */
  onLockedClick?: () => void;
  onPageChange: (page: number) => void;
}

function ActivityResults({ list, onLockedClick, onPageChange }: ResultsProps) {
  const hidden = list.pagination.total - list.data.length;
  if (list.pagination.total === 0) return <p>Geen activiteiten gevonden.</p>;

  return (
    <>
      <ul>
        {list.data.map((activity) => (
          <ActivityRow key={activity.id} activity={activity} onLockedClick={onLockedClick} />
        ))}
        {/* "The rest blurred": the Backend sends no data for them, so these are placeholders. */}
        {list.preview &&
          Array.from({ length: hidden }, (_, index) => (
            <li key={`locked-${index}`}>
              <span aria-hidden className="blur-sm select-none">
                Verborgen activiteit (sport, leeftijd, club)
              </span>
            </li>
          ))}
      </ul>
      {list.preview ? (
        hidden > 0 && (
          <p>
            Nog {hidden} activiteiten.{' '}
            <button type="button" onClick={onLockedClick}>
              Meld je aan om meer te zien
            </button>
          </p>
        )
      ) : (
        <PaginationControls pagination={list.pagination} onPageChange={onPageChange} />
      )}
    </>
  );
}

function ActivityRow({ activity, onLockedClick }: { activity: Activity; onLockedClick?: () => void }) {
  const summary = `(${activity.sport.name}, ${activity.minAge}-${activity.maxAge} jaar, ${activity.club.name})`;
  return (
    <li>
      {onLockedClick ? (
        <button type="button" onClick={onLockedClick}>
          {activity.name}
        </button>
      ) : (
        <Link to={paths.activity(activity.id)}>{activity.name}</Link>
      )}{' '}
      {summary}
    </li>
  );
}
