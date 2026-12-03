import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { INTEREST_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { SelectField } from '../../../shared/ui/form';
import type { ClubInterest, ClubInterestFilters, InterestStatus } from '../api';
import { interestsApi } from '../api';

const STATUS_OPTIONS = toOptions(INTEREST_STATUS_LABELS);

/**
 * BPMN process 5: the club sees "the parent's contact info and the child's age and interests",
 * calls or emails the parent, and marks the result ("Trial arranged" / "Not a match").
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
      <SelectField
        label="Status"
        value={filters.status ?? ''}
        options={[{ value: '', label: 'Alle' }, ...STATUS_OPTIONS]}
        onChange={(e) =>
          setFilters({ page: 1, status: (e.target.value || undefined) as InterestStatus | undefined })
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
    <li>
      <p>
        {interest.activity.name}, {new Date(interest.createdAt).toLocaleDateString('nl-NL')}
      </p>
      <p>
        Ouder: {parent.name ?? '(naam niet gedeeld)'}, {parent.email}, {parent.phone ?? '(geen telefoon)'}
      </p>
      <p>
        Kind:{' '}
        {child
          ? `${child.name ?? '(naam niet gedeeld)'}, ${child.age} jaar, sporten: ${
              child.favouriteSports.join(', ') || 'geen voorkeur'
            }`
          : 'niet gekozen'}
      </p>
      <SelectField
        label="Status"
        value={interest.status}
        options={STATUS_OPTIONS}
        disabled={disabled}
        onChange={(e) => onStatusChange(e.target.value as InterestStatus)}
      />
    </li>
  );
}
