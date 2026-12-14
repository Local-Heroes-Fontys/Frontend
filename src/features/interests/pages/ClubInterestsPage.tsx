import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { formatDate } from '../../../shared/lib/format';
import { INTEREST_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { InterestBadge } from '../../../shared/ui/StatusBadge';
import { SelectField } from '../../../shared/ui/FormFields';
import type { ClubInterest, ClubInterestFilters, InterestStatus } from '../api';
import { interestsApi } from '../api';

const STATUS_OPTIONS = toOptions(INTEREST_STATUS_LABELS);

/**
 * BPMN process 5: the club sees "the parent's contact info and the child's age", calls or emails
 * the parent, and marks the result ("Trial arranged" / "Not a match"). The BPMN also mentions the
 * child's interests, but the favourite sports are private: the Backend doesn't send them to clubs.
 */
export function ClubInterestsPage() {
  const [filters, setFilters] = useState<ClubInterestFilters>({ page: 1 });
  const interests = useAsync(() => interestsApi.listForClub(filters), JSON.stringify(filters));
  const update = useSubmit(async (id: number, status: InterestStatus) => {
    await interestsApi.updateStatus(id, status);
    interests.reload();
  });

  return (
    <section>
      <h1>Interesse van ouders</h1>
      <p>Neem contact op met de ouder en houd hier bij hoe het ging.</p>
      <SelectField
        label="Status"
        value={filters.status ?? ''}
        options={[{ value: '', label: 'Alle' }, ...STATUS_OPTIONS]}
        onChange={(e) =>
          setFilters({
            page: 1,
            status: (e.target.value || undefined) as InterestStatus | undefined,
          })
        }
      />
      <ErrorMessage error={update.error} />
      <AsyncContent state={interests}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 && <p>Geen interesse gevonden.</p>}
            <ul>
              {data.map((interest) => (
                <InterestItem
                  key={interest.id}
                  interest={interest}
                  disabled={update.submitting}
                  onStatusChange={(status) => void update.submit(interest.id, status)}
                />
              ))}
            </ul>
            <PaginationControls
              pagination={pagination}
              onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
            />
          </>
        )}
      </AsyncContent>
    </section>
  );
}

function InterestItem({
  interest,
  disabled,
  onStatusChange,
}: {
  interest: ClubInterest;
  disabled: boolean;
  onStatusChange: (status: InterestStatus) => void;
}) {
  const { parent, child } = interest;
  return (
    <li className="flex-col items-stretch">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{interest.activity.name}</strong>
        <span className="flex items-center gap-2 text-sm text-gray-600">
          {formatDate(interest.createdAt)}
          <InterestBadge status={interest.status} />
        </span>
      </div>
      <dl className="m-0 grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-gray-500">Ouder</dt>
        <dd>{parent.name ?? '(naam niet gedeeld)'}</dd>
        <dt className="text-gray-500">E-mail</dt>
        <dd>
          <a href={`mailto:${parent.email}`}>{parent.email}</a>
        </dd>
        <dt className="text-gray-500">Telefoon</dt>
        <dd>{parent.phone ?? '(niet gedeeld)'}</dd>
        <dt className="text-gray-500">Kind</dt>
        <dd>
          {child ? `${child.name ?? '(naam niet gedeeld)'}, ${child.age} jaar` : 'niet gekozen'}
        </dd>
      </dl>
      <SelectField
        label="Status bijwerken"
        value={interest.status}
        options={STATUS_OPTIONS}
        disabled={disabled}
        onChange={(e) => onStatusChange(e.target.value as InterestStatus)}
      />
    </li>
  );
}
