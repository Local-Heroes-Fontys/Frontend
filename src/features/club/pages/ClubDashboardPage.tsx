import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import type { Club } from '../api';
import { clubApi } from '../api';
import { toClubFormValues, toClubInput } from '../clubForm';
import { ClubFields } from '../components/ClubForm';

/** BPMN process 4: "Open the club dashboard". The club edits its own details without review. */
export function ClubDashboardPage() {
  const club = useAsync(clubApi.getOwn, 'own-club');
  return (
    <section>
      <h1>Clubdashboard</h1>
      <ul>
        <li>
          <Link to={paths.clubActivities}>Mijn activiteiten</Link>
        </li>
        <li>
          <Link to={paths.newClubActivity}>Nieuwe activiteit</Link>
        </li>
        <li>
          <Link to={paths.clubInterests}>Interesse van ouders</Link>
        </li>
      </ul>
      <h2>Clubgegevens</h2>
      <AsyncContent state={club}>{(loaded) => <OwnClubForm club={loaded} />}</AsyncContent>
    </section>
  );
}

function OwnClubForm({ club }: { club: Club }) {
  const [values, setValues] = useState(() => toClubFormValues(club));
  const [saved, setSaved] = useState(false);
  const { submit, submitting, error } = useSubmit(clubApi.updateOwn);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaved(Boolean(await submit(toClubInput(values))));
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>Wijzigingen zijn meteen zichtbaar voor ouders.</p>
      <ClubFields values={values} onChange={setValues} error={error} />
      <ErrorMessage error={error} />
      {saved && <p>Opgeslagen.</p>}
      <button type="submit" disabled={submitting}>
        Opslaan
      </button>
    </form>
  );
}
