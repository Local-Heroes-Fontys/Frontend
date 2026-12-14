import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatDate } from '../../../shared/lib/format';
import { APPROVAL_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { ApprovalBadge } from '../../../shared/ui/StatusBadge';
import { ActivityCardList } from '../../activities/components/ActivityCardList';
import type { Activity, ApprovalStatus } from '../../activities/types';
import { adminApi } from '../api';

/**
 * The review queue (BPMN process 5): new and changed activities wait as PENDING. Opens on PENDING,
 * because that is what needs a decision; "Alle" shows everything.
 */
export function AdminActivitiesPage() {
  const [query, setQuery] = useState<{ approvalStatus?: ApprovalStatus; page: number }>({
    approvalStatus: 'PENDING',
    page: 1,
  });
  const activities = useAsync(() => adminApi.listActivities(query), JSON.stringify(query));

  return (
    <section>
      <h1>Activiteiten beoordelen</h1>
      <p>
        Nieuwe en gewijzigde activiteiten zijn pas zichtbaar voor ouders als je ze goedkeurt. Open
        een activiteit om haar te bekijken en een beslissing te nemen.
      </p>
      <fieldset className="grid gap-4 sm:grid-cols-3">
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
              <ActivityCardList>
                {data.map((activity) => (
                  <ReviewCard key={activity.id} activity={activity} />
                ))}
              </ActivityCardList>
              <PaginationControls
                pagination={pagination}
                onPageChange={(page) => setQuery((current) => ({ ...current, page }))}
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
  return (
    <li>
      <hgroup>
        <Eyebrow>
          {activity.sport.name} · {activity.minAge}-{activity.maxAge} jaar
        </Eyebrow>
        <h3>
          <Link to={paths.adminActivity(activity.id)}>{activity.name}</Link>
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
      <Actions>
        <ArrowLink to={paths.adminActivity(activity.id)}>Beoordelen</ArrowLink>
      </Actions>
    </li>
  );
}
