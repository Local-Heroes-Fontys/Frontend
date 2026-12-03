import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Card } from '../../../shared/ui/Card';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import type { Club } from '../api';
import { clubApi } from '../api';
import { toClubFormValues, toClubInput } from '../clubForm';
import { ClubFields } from '../components/ClubFields';

/** BPMN process 4: "Open the club dashboard". The club edits its own details without review. */
export function ClubDashboardPage() {
  const club = useAsync(clubApi.getOwn, 'own-club');
  return (
    <section>
      <h1>Clubdashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card title={<Link to={paths.clubActivities}>Mijn activiteiten</Link>}>
          <p>Bekijk de status van je activiteiten en wat de beheerder heeft gevraagd.</p>
        </Card>
        <Card title={<Link to={paths.newClubActivity}>Nieuwe activiteit</Link>}>
          <p>Voeg een activiteit toe. De beheerder keurt haar goed voordat ouders haar zien.</p>
        </Card>
        <Card title={<Link to={paths.clubInterests}>Interesse van ouders</Link>}>
          <p>Ouders die interesse hebben getoond, met hun contactgegevens.</p>
        </Card>
      </div>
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
