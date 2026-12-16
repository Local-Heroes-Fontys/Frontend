import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { formatDate } from '../../../shared/lib/format';
import { APPROVAL_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { ApprovalBadge } from '../../../shared/ui/StatusBadge';
import { activitiesApi } from '../../activities/api';
import type { Activity, ApprovalStatus } from '../../activities/types';
import { useApprovalListQuery } from '../../activities/useApprovalListQuery';

/**
 * The club's own activities with their review status, so it "knows the result" (BPMN process 4):
 * a NEEDS_CHANGES activity shows what to fix, and editing it sends it again.
 */
export function OwnActivitiesPage() {
  const [query, setQuery] = useApprovalListQuery();
  const activities = useAsync(() => activitiesApi.listOwn(query), JSON.stringify(query));
  // Deleting the only activity on a later page goes back one page, so the club doesn't land on an
  // empty page ("Pagina 2 van 1"); the new page loads because `query` is the key.
  const remove = useSubmit(async (id: number, lastOnPage: boolean) => {
    await activitiesApi.remove(id);
    if (lastOnPage && query.page > 1) {
      setQuery({ ...query, page: query.page - 1 });
    } else {
      activities.reload();
    }
  });

  return (
    <section>
      <h1>Mijn activiteiten</h1>
      <p>
        Een nieuwe of gewijzigde activiteit ziet een ouder pas als de beheerder haar heeft
        goedgekeurd. Vraagt de beheerder om een aanpassing, dan staat de opmerking bij de
        activiteit.
      </p>
      <Actions>
        <ArrowLink to={paths.newClubActivity}>Nieuwe activiteit</ArrowLink>
      </Actions>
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
      <ErrorMessage error={remove.error} />
      <AsyncContent state={activities}>
        {({ data, pagination }) =>
          pagination.total === 0 ? (
            <p>
              {query.approvalStatus
                ? 'Geen activiteiten met deze status.'
                : 'Je hebt nog geen activiteiten.'}
            </p>
          ) : (
            <>
              <p>
                <strong>
                  {pagination.total} {pagination.total === 1 ? 'activiteit' : 'activiteiten'}
                </strong>{' '}
                gevonden
              </p>
              {data.length === 0 ? (
                <p>Geen activiteiten op deze pagina.</p>
              ) : (
                // Cards of one size (brand.css), so their buttons line up.
                <ul className="even-cards md:grid-cols-2 xl:grid-cols-3">
                  {data.map((activity) => (
                    <OwnActivityCard
                      key={activity.id}
                      activity={activity}
                      removing={remove.submitting}
                      onRemove={() => {
                        if (confirm(`"${activity.name}" verwijderen?`))
                          void remove.submit(activity.id, data.length === 1);
                      }}
                    />
                  ))}
                </ul>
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

interface CardProps {
  activity: Activity;
  removing: boolean;
  onRemove: () => void;
}

/** One own activity: where it stands in the review, the admin's note, and what the club can do. */
function OwnActivityCard({ activity, removing, onRemove }: CardProps) {
  const editPath = paths.editClubActivity(activity.id);
  return (
    <li>
      <hgroup>
        <Eyebrow>
          {activity.sport.name} · {activity.minAge}-{activity.maxAge} jaar
        </Eyebrow>
        <h3 title={activity.name}>
          <Link to={editPath}>{activity.name}</Link>
        </h3>
      </hgroup>
      <dl>
        <dt>Status</dt>
        <dd>
          <ApprovalBadge status={activity.approvalStatus} />
        </dd>
        <dt>Bijgewerkt</dt>
        <dd>{formatDate(activity.updatedAt)}</dd>
      </dl>
      {activity.reviewNote && (
        <p>
          <strong>Opmerking van de beheerder:</strong> {activity.reviewNote}
        </p>
      )}
      {/* Deleting on the left, the main action on the right (brand.css, `li > footer`). */}
      <footer>
        <button type="button" disabled={removing} onClick={onRemove}>
          Verwijderen
        </button>
        <ArrowLink to={editPath}>
          {activity.approvalStatus === 'NEEDS_CHANGES'
            ? 'Aanpassen en opnieuw versturen'
            : 'Wijzigen'}
        </ArrowLink>
      </footer>
    </li>
  );
}
