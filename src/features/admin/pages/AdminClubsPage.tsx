import { Link, useLocation } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { APPROVAL_STATUS_LABELS } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { ApprovalBadge, BlockedBadge } from '../../../shared/ui/StatusBadge';
import type { ApprovalStatus } from '../../activities/types';
import { useApprovalListQuery } from '../../activities/useApprovalListQuery';
import type { Club } from '../../club/api';
import { adminApi } from '../api';
import { BlockToggle } from '../components/BlockToggle';
import { fromQueue } from '../reviewed';

const CLUB_STATUS_OPTIONS = [
  { value: '', label: 'Alle' },
  ...(['PENDING', 'APPROVED', 'REJECTED'] as const).map((value) => ({
    value,
    label: APPROVAL_STATUS_LABELS[value],
  })),
];

/** Every club with any status; blocking takes a whole club offline. */
export function AdminClubsPage() {
  // In the URL, like the review queue: a reload, the back button and "Terug naar de clubs" keep
  // the filter and the page.
  const [query, setQuery] = useApprovalListQuery();
  // Clubs have no NEEDS_CHANGES; a URL typed by hand could still ask for it: show every club then.
  const approvalStatus =
    query.approvalStatus === 'NEEDS_CHANGES' ? undefined : query.approvalStatus;
  const page = query.page;
  const clubs = useAsync(
    () => adminApi.listClubs({ approvalStatus, page }),
    JSON.stringify([approvalStatus, page]),
  );

  return (
    <section>
      <h1>Clubs</h1>
      <p>
        Alleen een beheerder maakt een club aan, met de eerste vertegenwoordiger. Een geblokkeerde
        club en haar activiteiten zijn niet meer zichtbaar voor ouders.
      </p>
      <Actions>
        <ArrowLink to={paths.adminNewClub}>Nieuwe club aanmaken</ArrowLink>
      </Actions>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend>Filter</legend>
        <SelectField
          label="Status"
          value={approvalStatus ?? ''}
          options={CLUB_STATUS_OPTIONS}
          onChange={(e) =>
            setQuery({
              page: 1,
              approvalStatus: (e.target.value || undefined) as ApprovalStatus | undefined,
            })
          }
        />
      </fieldset>
      <AsyncContent state={clubs}>
        {({ data, pagination }) =>
          pagination.total === 0 ? (
            <p>{approvalStatus ? 'Geen clubs met deze status.' : 'Er zijn nog geen clubs.'}</p>
          ) : (
            <>
              <p>
                <strong>
                  {pagination.total} {pagination.total === 1 ? 'club' : 'clubs'}
                </strong>{' '}
                gevonden
              </p>
              <ul className="even-cards md:grid-cols-2 xl:grid-cols-3">
                {data.map((club) => (
                  <ClubCard key={club.id} club={club} onChanged={clubs.reload} />
                ))}
              </ul>
              <PaginationControls
                pagination={pagination}
                onPageChange={(next) => setQuery({ approvalStatus, page: next })}
              />
            </>
          )
        }
      </AsyncContent>
    </section>
  );
}

/** One club: where it is, its status, and blocking as the card's small action. */
function ClubCard({ club, onChanged }: { club: Club; onChanged: () => void }) {
  // The club page goes back to this view of the list (filter and page).
  const back = fromQueue(useLocation().search);
  return (
    <li>
      <hgroup>
        <Eyebrow>{club.address}</Eyebrow>
        {/* even-cards cuts a long name off after two lines; the full name shows on hover. */}
        <h3 title={club.name}>
          <Link to={paths.adminClub(club.id)} state={back}>
            {club.name}
          </Link>
        </h3>
      </hgroup>
      <dl>
        <dt>Status</dt>
        <dd>
          <ApprovalBadge status={club.approvalStatus} />
        </dd>
        <dt>Account</dt>
        <dd>
          <BlockedBadge blocked={club.blocked} />
        </dd>
      </dl>
      {/* Blocking on the left, the main action on the right (brand.css, `li > footer`). */}
      <footer>
        <BlockToggle
          subject={`club "${club.name}"`}
          blocked={club.blocked}
          onChange={async (blocked) => {
            await adminApi.setClubBlocked(club.id, blocked);
            onChanged();
          }}
        />
        <ArrowLink to={paths.adminClub(club.id)} state={back} variant="brand">
          Bekijken
        </ArrowLink>
      </footer>
    </li>
  );
}
