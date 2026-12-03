import { Link, useNavigate, useSearchParams } from 'react-router';

import { paths, readRedirect } from '../../../app/paths';
import { childrenApi } from '../api';
import { ChildForm } from '../components/ChildForm';

/**
 * BPMN process 2, after the account is created: "Add a child now? (optional)". Either way the
 * parent goes back to the page they started from ("Parent is logged in and sees all content").
 */
export function SignupChildStepPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = readRedirect(searchParams, paths.activities);

  return (
    <section>
      <h1>Je account is aangemaakt</h1>
      <p>Voeg nu een kind toe, dan zie je activiteiten die bij de leeftijd en favoriete sporten passen.</p>
      <ChildForm
        submitLabel="Kind toevoegen"
        onSubmit={async (input) => {
          await childrenApi.create(input);
          navigate(next);
        }}
      />
      <p>
        <Link to={next}>Later</Link>
      </p>
    </section>
  );
}
