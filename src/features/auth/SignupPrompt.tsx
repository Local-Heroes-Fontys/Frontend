import { Link, useLocation } from 'react-router';

import { paths, withRedirect } from '../../app/paths';

interface Props {
  /** Where to return after signing up or logging in. Defaults to the current page. */
  back?: string;
  message?: string;
}

/**
 * BPMN process 1: "Please sign up first" / "Ask the parent to create an account first". Both links
 * bring the visitor back afterwards. Shown as a page by RequireRole and inside SignupDialog.
 */
export function SignupPrompt({
  back,
  message = 'Maak een gratis account aan om dit te zien.',
}: Props) {
  const { pathname, search } = useLocation();
  const target = back ?? pathname + search;
  return (
    <section>
      <h2>Meld je eerst aan</h2>
      <p>{message}</p>
      <p>
        <Link to={withRedirect(paths.signup, target)}>Account aanmaken (gratis)</Link> of{' '}
        <Link to={withRedirect(paths.login, target)}>inloggen</Link> als je al een account hebt.
      </p>
    </section>
  );
}
