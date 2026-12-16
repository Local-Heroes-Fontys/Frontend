import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { formatDate } from '../../../shared/lib/format';
import { INTEREST_STATUS_LABELS, toOptions } from '../../../shared/lib/labels';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { Panel } from '../../../shared/ui/Panel';
import { InterestBadge } from '../../../shared/ui/StatusBadge';
import type { ClubInterest, InterestStatus } from '../api';
import { interestsApi } from '../api';
import { useInterestFilters } from '../useInterestFilters';

const STATUS_OPTIONS = toOptions(INTEREST_STATUS_LABELS);

/**
 * BPMN process 5: the club sees "the parent's contact info and the child's age", calls or emails
 * the parent, and marks the result ("Trial arranged" / "Not a match"). The BPMN also mentions the
 * child's interests, but the favourite sports are private: the Backend doesn't send them to clubs.
 */
export function ClubInterestsPage() {
  const [query, setQuery] = useInterestFilters();
  const interests = useAsync(() => interestsApi.listForClub(query), JSON.stringify(query));

  return (
    <section>
      <h1>Interesse van ouders</h1>
      <p>
        Neem contact op met de ouder en houd hier bij hoe het ging. Een naam of telefoonnummer staat
        er alleen als de ouder die heeft ingevuld.
      </p>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend>Filter</legend>
        <SelectField
          label="Status"
          value={query.status ?? ''}
          options={[{ value: '', label: 'Alle' }, ...STATUS_OPTIONS]}
          onChange={(e) =>
            setQuery({
              page: 1,
              status: (e.target.value || undefined) as InterestStatus | undefined,
            })
          }
        />
      </fieldset>
      <AsyncContent state={interests}>
        {({ data, pagination }) =>
          pagination.total === 0 ? (
            query.status ? (
              <p>Geen interesse met deze status.</p>
            ) : (
              <Panel action={<ArrowLink to={paths.clubActivities}>Mijn activiteiten</ArrowLink>}>
                <p>
                  Er heeft nog geen ouder interesse getoond. Ouders zien een activiteit zodra de
                  beheerder haar heeft goedgekeurd.
                </p>
              </Panel>
            )
          ) : (
            <>
              <p>
                <strong>{pagination.total} keer interesse</strong> gevonden
              </p>
              {data.length === 0 ? (
                <p>Geen interesse op deze pagina.</p>
              ) : (
                <ul className="even-cards md:grid-cols-2 xl:grid-cols-3">
                  {data.map((interest) => (
                    <InterestCard
                      key={interest.id}
                      interest={interest}
                      onChanged={interests.reload}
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
  interest: ClubInterest;
  onChanged: () => void;
}

/** One interest: the activity, who to contact, and the status the club keeps up to date. */
function InterestCard({ interest, onChanged }: CardProps) {
  const { parent, child } = interest;
  // Per card, so a failed change shows next to the status that didn't change.
  const update = useSubmit(async (status: InterestStatus) => {
    await interestsApi.updateStatus(interest.id, status);
    onChanged();
  });

  return (
    <li>
      <header>
        <hgroup>
          <Eyebrow>Interesse op {formatDate(interest.createdAt)}</Eyebrow>
          <h3 title={interest.activity.name}>{interest.activity.name}</h3>
        </hgroup>
        <InterestBadge status={interest.status} />
      </header>
      {/* Wide enough for "Telefoon". */}
      <dl className="grid-cols-[6.5rem_minmax(0,1fr)]">
        <dt>Ouder</dt>
        <dd>{parent.name ?? '(naam niet gedeeld)'}</dd>
        <dt>E-mail</dt>
        <dd>
          <a href={`mailto:${parent.email}`}>{parent.email}</a>
        </dd>
        <dt>Telefoon</dt>
        <dd>
          {parent.phone ? <a href={`tel:${parent.phone}`}>{parent.phone}</a> : '(niet gedeeld)'}
        </dd>
        <dt>Kind</dt>
        <dd>
          {child ? `${child.name ?? '(naam niet gedeeld)'}, ${child.age} jaar` : 'niet gekozen'}
        </dd>
      </dl>
      <SelectField
        label="Status wijzigen"
        value={interest.status}
        options={STATUS_OPTIONS}
        disabled={update.submitting}
        onChange={(e) => void update.submit(e.target.value as InterestStatus)}
      />
      <ErrorMessage error={update.error} />
    </li>
  );
}
