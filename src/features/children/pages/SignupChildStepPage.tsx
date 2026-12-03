import { Link, useNavigate, useSearchParams } from 'react-router';

import { paths, readRedirect } from '../../../app/paths';
import { childrenApi } from '../api';
import { ChildForm } from '../components/ChildForm';

/**
 * BPMN process 2, step 2: "Add a child now? (optional)". Either way the parent goes back to the
 * page they started from ("Parent is logged in and sees all content"). Coming from the activity
 * list, it opens filtered for the new child (process 1: "filtered by the child's age and
 * favourite sports").
 */
export function SignupChildStepPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = readRedirect(searchParams, paths.activities);

  return (
    <section>
      <p>Stap 2 van 2: je kind (optioneel)</p>
      <h1>Je account is aangemaakt</h1>
      <p>
        Voeg nu je kind toe. Dan laten we activiteiten zien die passen bij de leeftijd en de sporten
        die je kind leuk vindt. Je kunt dit ook later doen via <strong>Mijn profiel</strong>.
      </p>
      <ChildForm
        submitLabel="Kind toevoegen en verder"
        onSubmit={async (input) => {
          const child = await childrenApi.create(input);
          navigate(next === paths.activities ? paths.activitiesForChild(child.id) : next);
        }}
      />
      <p>
        <Link to={next}>Nu overslaan, later toevoegen</Link>
      </p>
    </section>
  );
}
