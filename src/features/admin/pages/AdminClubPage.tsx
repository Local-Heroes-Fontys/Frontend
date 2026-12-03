import type { FormEvent } from 'react';
import { useState } from 'react';
import { useParams } from 'react-router';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { APPROVAL_STATUS_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import type { Representative } from '../api';
import { adminApi, EMPTY_REPRESENTATIVE } from '../api';
import { BlockToggle } from '../components/BlockToggle';
import { RepresentativeFields } from '../components/RepresentativeFields';

/** One club: its details, blocking, and adding another representative. */
export function AdminClubPage() {
  const id = Number(useParams().id);
  const club = useAsync(() => adminApi.getClub(id), String(id));

  return (
    <section>
      <AsyncContent state={club}>
        {(loaded) => (
          <>
            <h1>{loaded.name}</h1>
            <p>Status: {APPROVAL_STATUS_LABELS[loaded.approvalStatus]}</p>
            <p>Adres: {loaded.address}</p>
            {loaded.description && <p>{loaded.description}</p>}
            <p>
              Contact: {loaded.contactName ?? '-'}, {loaded.contactPhone ?? '-'},{' '}
              {loaded.contactEmail ?? '-'}
            </p>
            <p>
              {loaded.blocked ? 'Geblokkeerd. ' : 'Niet geblokkeerd. '}
              <BlockToggle
                subject={`club "${loaded.name}"`}
                blocked={loaded.blocked}
                onChange={async (blocked) => {
                  await adminApi.setClubBlocked(id, blocked);
                  club.reload();
                }}
              />
            </p>
          </>
        )}
      </AsyncContent>
      <h2>Vertegenwoordiger toevoegen</h2>
      <AddRepresentativeForm clubId={id} />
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
        <p>
          {added.name} ({added.email}) is toegevoegd. Geef het tijdelijke wachtwoord door.
        </p>
      )}
      <button type="submit" disabled={submitting}>
        Toevoegen
      </button>
    </form>
  );
}
