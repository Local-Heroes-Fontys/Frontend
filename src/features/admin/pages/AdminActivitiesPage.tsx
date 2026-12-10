import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatDate } from '../../../shared/lib/format';
import { APPROVAL_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { ApprovalBadge } from '../../../shared/ui/StatusBadge';
import { SelectField } from '../../../shared/ui/FormFields';
import type { ApprovalStatus } from '../../activities/types';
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
      <AsyncContent state={activities}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 && <p>Geen activiteiten.</p>}
            <ul>
              {data.map((activity) => (
                <li key={activity.id}>
                  <span className="grow">
                    <Link to={paths.adminActivity(activity.id)}>{activity.name}</Link>
                    <span className="block text-sm text-gray-600">
                      {activity.club.name} · {activity.sport.name} · bijgewerkt{' '}
                      {formatDate(activity.updatedAt)}
                    </span>
                  </span>
                  <ApprovalBadge status={activity.approvalStatus} />
                  <Link to={paths.adminActivity(activity.id)}>Beoordelen</Link>
                </li>
              ))}
            </ul>
            <PaginationControls
              pagination={pagination}
              onPageChange={(page) => setQuery((current) => ({ ...current, page }))}
            />
          </>
        )}
      </AsyncContent>
    </section>
  );
}
