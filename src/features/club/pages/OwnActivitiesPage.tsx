import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { APPROVAL_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { ApprovalBadge } from '../../../shared/ui/StatusBadge';
import { SelectField } from '../../../shared/ui/FormFields';
import { activitiesApi } from '../../activities/api';
import type { ApprovalStatus } from '../../activities/types';

/**
 * The club's own activities with their review status, so it "knows the result" (BPMN process 4):
 * a NEEDS_CHANGES activity shows what to fix, and editing it sends it again.
 */
export function OwnActivitiesPage() {
  const [query, setQuery] = useState<{ approvalStatus?: ApprovalStatus; page: number }>({
    page: 1,
  });
  const activities = useAsync(() => activitiesApi.listOwn(query), JSON.stringify(query));
  const remove = useSubmit(async (id: number) => {
    await activitiesApi.remove(id);
    activities.reload();
  });

  return (
    <section>
      <h1>Mijn activiteiten</h1>
      <p>
        <Link to={paths.newClubActivity}>Nieuwe activiteit</Link>
      </p>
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
      <ErrorMessage error={remove.error} />
      <AsyncContent state={activities}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 && <p>Geen activiteiten.</p>}
            <ul>
              {data.map((activity) => (
                <li key={activity.id}>
                  <strong className="grow">{activity.name}</strong>
                  <ApprovalBadge status={activity.approvalStatus} />
                  {activity.reviewNote && (
                    <p className="m-0 w-full text-sm">
                      Opmerking van de beheerder: {activity.reviewNote}
                    </p>
                  )}
                  <Link to={paths.editClubActivity(activity.id)}>
                    {activity.approvalStatus === 'NEEDS_CHANGES'
                      ? 'Aanpassen en opnieuw versturen'
                      : 'Wijzigen'}
                  </Link>{' '}
                  <button
                    type="button"
                    disabled={remove.submitting}
                    onClick={() => {
                      if (confirm(`"${activity.name}" verwijderen?`))
                        void remove.submit(activity.id);
                    }}
                  >
                    Verwijderen
                  </button>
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
