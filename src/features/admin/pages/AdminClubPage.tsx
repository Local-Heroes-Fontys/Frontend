import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Card } from '../../../shared/ui/Card';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { ApprovalBadge, BlockedBadge } from '../../../shared/ui/StatusBadge';
import { WithAside } from '../../../shared/ui/WithAside';
import type { Representative } from '../api';
import { adminApi, EMPTY_REPRESENTATIVE } from '../api';
import { BlockToggle } from '../components/BlockToggle';
import { RepresentativeFields } from '../components/RepresentativeFields';
import { TemporaryPasswordInfo } from '../components/TemporaryPasswordInfo';
import { queuePath } from '../reviewed';

/** One club: its details, blocking, and adding another representative. */
export function AdminClubPage() {
  const id = Number(useParams().id);
  const club = useAsync(() => adminApi.getClub(id), String(id));
  // The club list with the filter and page it was opened from.
  const list = queuePath(useLocation().state, paths.adminClubs);

  return (
    <section>
      <p>
        <Link to={list}>Terug naar de clubs</Link>
      </p>
      <AsyncContent state={club}>
        {(loaded) => (
          <>
            <h1>{loaded.name}</h1>
            {loaded.description && <p>{loaded.description}</p>}
            <Card
              title="Clubgegevens"
              aside={
                <span className="flex flex-wrap gap-2">
                  <ApprovalBadge status={loaded.approvalStatus} />
                  <BlockedBadge blocked={loaded.blocked} />
                </span>
              }
              actions={
                <BlockToggle
                  subject={`club "${loaded.name}"`}
                  blocked={loaded.blocked}
                  onChange={async (blocked) => {
                    await adminApi.setClubBlocked(id, blocked);
                    club.reload();
                  }}
                />
              }
            >
              {/* Wide enough for "Contactpersoon". */}
              <dl className="grid-cols-[8rem_minmax(0,1fr)]">
                <dt>Adres</dt>
                <dd>{loaded.address}</dd>
                <dt>Contactpersoon</dt>
                <dd>{loaded.contactName ?? '-'}</dd>
                <dt>Telefoon</dt>
                <dd>{loaded.contactPhone ?? '-'}</dd>
                <dt>E-mail</dt>
                <dd>{loaded.contactEmail ?? '-'}</dd>
              </dl>
            </Card>
            {/* Only for a club that exists: an unknown id shows the error above, not a form that
                can't be sent. */}
            <h2>Vertegenwoordiger toevoegen</h2>
            <p>Een club kan meer vertegenwoordigers hebben. Ze beheren samen dezelfde club.</p>
            <WithAside aside={<TemporaryPasswordInfo />}>
              <AddRepresentativeForm clubId={id} />
            </WithAside>
          </>
        )}
      </AsyncContent>
    </section>
  );
}

function AddRepresentativeForm({ clubId }: { clubId: number }) {
  const [values, setValues] = useState(EMPTY_REPRESENTATIVE);
  const [added, setAdded] = useState<Representative>();
  const { submit, submitting, error } = useSubmit(adminApi.addRepresentative);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const representative = await submit(clubId, values);
    if (representative) {
      setAdded(representative);
      setValues(EMPTY_REPRESENTATIVE);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <RepresentativeFields values={values} onChange={setValues} error={error} />
      <ErrorMessage error={error} />
      {added && (
        <p role="status">
          {added.name} ({added.email}) is toegevoegd. Geef het tijdelijke wachtwoord door.
        </p>
      )}
      <button type="submit" disabled={submitting}>
        Toevoegen
      </button>
    </form>
  );
}
