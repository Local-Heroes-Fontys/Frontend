import { useState } from 'react';
import { Link } from 'react-router';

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
import type { Club } from '../../club/api';
import type { ClubApprovalStatus } from '../api';
import { adminApi } from '../api';
import { BlockToggle } from '../components/BlockToggle';

const CLUB_STATUS_OPTIONS = [
  { value: '', label: 'Alle' },
  ...(['PENDING', 'APPROVED', 'REJECTED'] as const).map((value) => ({
    value,
    label: APPROVAL_STATUS_LABELS[value],
  })),
];

/** Every club with any status; blocking takes a whole club offline. */
export function AdminClubsPage() {
  const [query, setQuery] = useState<{ approvalStatus?: ClubApprovalStatus; page: number }>({
    page: 1,
  });
  const clubs = useAsync(() => adminApi.listClubs(query), JSON.stringify(query));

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
          value={query.approvalStatus ?? ''}
          options={CLUB_STATUS_OPTIONS}
          onChange={(e) =>
            setQuery({
              page: 1,
              approvalStatus: (e.target.value || undefined) as ClubApprovalStatus | undefined,
            })
          }
        />
      </fieldset>
      <AsyncContent state={clubs}>
        {({ data, pagination }) =>
          pagination.total === 0 ? (
            <p>
              {query.approvalStatus ? 'Geen clubs met deze status.' : 'Er zijn nog geen clubs.'}
            </p>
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
                onPageChange={(page) => setQuery((current) => ({ ...current, page }))}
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
  return (
    <li>
      <hgroup>
        <Eyebrow>{club.address}</Eyebrow>
        {/* even-cards cuts a long name off after two lines; the full name shows on hover. */}
        <h3 title={club.name}>
          <Link to={paths.adminClub(club.id)}>{club.name}</Link>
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
      <Actions>
        <ArrowLink to={paths.adminClub(club.id)} variant="brand">
          Bekijken
        </ArrowLink>
      </Actions>
      <footer>
        <BlockToggle
          subject={`club "${club.name}"`}
          blocked={club.blocked}
          onChange={async (blocked) => {
            await adminApi.setClubBlocked(club.id, blocked);
            onChanged();
          }}
        />
      </footer>
    </li>
  );
}
