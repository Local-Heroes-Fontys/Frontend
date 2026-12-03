import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { APPROVAL_STATUS_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { ApprovalBadge, BlockedBadge } from '../../../shared/ui/StatusBadge';
import { SelectField } from '../../../shared/ui/FormFields';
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
        <Link to={paths.adminNewClub}>Nieuwe club aanmaken</Link>
      </p>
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
      <AsyncContent state={clubs}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 && <p>Geen clubs.</p>}
            <ul>
              {data.map((club) => (
                <li key={club.id}>
                  <span className="grow">
                    <Link to={paths.adminClub(club.id)}>{club.name}</Link>
                    <span className="block text-sm text-gray-600">{club.address}</span>
                  </span>
                  <ApprovalBadge status={club.approvalStatus} />
                  <BlockedBadge blocked={club.blocked} />
                  <BlockToggle
                    subject={`club "${club.name}"`}
                    blocked={club.blocked}
                    onChange={async (blocked) => {
                      await adminApi.setClubBlocked(club.id, blocked);
                      clubs.reload();
                    }}
                  />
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
