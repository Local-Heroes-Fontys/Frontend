import { Link, useLocation } from 'react-router';

import { paths, withRedirect } from '../../app/paths';

/** BPMN process 1: "Please sign up first". Both links bring the visitor back to this page. */
export function SignupPrompt() {
  const { pathname, search } = useLocation();
  const back = pathname + search;
  return (
    <section>
      <h2>Meld je eerst aan</h2>
      <p>Maak een gratis account aan om dit te zien.</p>
      <p>
        <Link to={withRedirect(paths.signup, back)}>Account aanmaken</Link> of{' '}
        <Link to={withRedirect(paths.login, back)}>inloggen</Link>
      </p>
    </section>
  );
}
