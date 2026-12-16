import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatDate } from '../../../shared/lib/format';
import { APPROVAL_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { Panel } from '../../../shared/ui/Panel';
import { ApprovalBadge } from '../../../shared/ui/StatusBadge';
import { ActivityCardList } from '../../activities/components/ActivityCardList';
import type { Activity, ApprovalStatus } from '../../activities/types';
import { useApprovalListQuery } from '../../activities/useApprovalListQuery';
import { adminApi } from '../api';
import { fromQueue, readReviewed, REVIEWED_TEXT } from '../reviewed';

/**
 * The review queue (BPMN process 5): new and changed activities wait as PENDING. Opens on PENDING,
 * because that is what needs a decision; "Alle" shows everything.
 */
export function AdminActivitiesPage() {
  const [query, setQuery] = useApprovalListQuery('PENDING');
  const activities = useAsync(() => adminApi.listActivities(query), JSON.stringify(query));
  const location = useLocation();
  const navigate = useNavigate();
  const [reviewed] = useState(() => readReviewed(location.state));

  // Read the review page's decision once, then clear it from the history: a reload or the back
  // button doesn't confirm it again. The page opens at the top, where the confirmation is: the
  // router keeps the review page's scroll position, which is usually at its form.
  useEffect(() => {
    if (readReviewed(location.state)) {
      window.scrollTo(0, 0);
      navigate(location.pathname + location.search, { replace: true, state: null });
    }
  }, [location, navigate]);

  return (
    <section>
      <h1>Activiteiten beoordelen</h1>
      <p>
        Nieuwe en gewijzigde activiteiten zijn pas zichtbaar voor ouders als je ze goedkeurt. Open
        een activiteit om haar te bekijken en een beslissing te nemen.
      </p>
      {reviewed && (
        <Panel role="status">
          <p>
            „{reviewed.name}” {REVIEWED_TEXT[reviewed.decision]}
          </p>
        </Panel>
      )}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend>Filter</legend>
        <SelectField
          label="Status"
          value={query.approvalStatus ?? ''}
          options={[{ value: '', label: 'Alle' }, ...toOptions(APPROVAL_STATUS_LABELS)]}
          onChange={(e) =>
            setQuery({
              page: 1,
              approvalStatus: (e.target.value || undefined) as ApprovalStatus | undefined,
            })
          }
        />
      </fieldset>
      <AsyncContent state={activities}>
        {({ data, pagination }) =>
          pagination.total === 0 ? (
            <p>
              {query.approvalStatus
                ? 'Geen activiteiten met deze status.'
                : 'Er zijn nog geen activiteiten.'}
            </p>
          ) : (
            <>
              <p>
                <strong>
                  {pagination.total} {pagination.total === 1 ? 'activiteit' : 'activiteiten'}
                </strong>{' '}
                gevonden
              </p>
              {/* A decision on the only activity of a later page returns here with that page
                  empty ("Pagina 2 van 1"); "Vorige" below leads back. */}
              {data.length === 0 ? (
                <p>Geen activiteiten op deze pagina.</p>
              ) : (
                <ActivityCardList even>
                  {data.map((activity) => (
                    <ReviewCard key={activity.id} activity={activity} />
                  ))}
                </ActivityCardList>
              )}
              <PaginationControls
                pagination={pagination}
                onPageChange={(page) => setQuery({ ...query, page })}
              />
            </>
          )
        }
      </AsyncContent>
    </section>
  );
}

/** One activity in the queue: what it is, whose it is, and where it stands. */
function ReviewCard({ activity }: { activity: Activity }) {
  // The review page goes back to this view of the queue (filter and page).
  const back = fromQueue(useLocation().search);
  return (
    <li>
      <hgroup>
        <Eyebrow>
          {activity.sport.name} · {activity.minAge}-{activity.maxAge} jaar
        </Eyebrow>
        <h3 title={activity.name}>
          <Link to={paths.adminActivity(activity.id)} state={back}>
            {activity.name}
          </Link>
        </h3>
        <p>{activity.club.name}</p>
      </hgroup>
      <dl>
        <dt>Status</dt>
        <dd>
          <ApprovalBadge status={activity.approvalStatus} />
        </dd>
        <dt>Bijgewerkt</dt>
        <dd>{formatDate(activity.updatedAt)}</dd>
      </dl>
      {/* On the right, as on the other admin cards (brand.css, `li > footer`). */}
      <footer>
        <ArrowLink to={paths.adminActivity(activity.id)} state={back}>
          Beoordelen
        </ArrowLink>
      </footer>
    </li>
  );
}
