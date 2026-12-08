import { useLocation } from 'react-router';

import { paths, withRedirect } from '../../app/paths';
import { Actions } from '../../shared/ui/Actions';
import { ArrowLink } from '../../shared/ui/ArrowLink';
import { ArrowTextLink } from '../../shared/ui/ArrowTextLink';

interface Props {
  /** Where to return after signing up or logging in. Defaults to the current page. */
  back?: string;
  message?: string;
}

/**
 * BPMN process 1: "Please sign up first" (flow pop-up "Account needed"): two clear choices, "Create
 * free account" or "I already have an account". Both bring the visitor back afterwards. Shown as a
 * page by RequireRole and inside SignupDialog.
 */
export function SignupPrompt({
  back,
  message = 'Maak een gratis account aan om dit te zien.',
}: Props) {
  const { pathname, search } = useLocation();
  const target = back ?? pathname + search;
  return (
    <section>
      <h2>Maak eerst een gratis account</h2>
      <p>{message}</p>
      <Actions>
        <ArrowLink to={withRedirect(paths.signup, target)}>Maak een gratis account</ArrowLink>
        <ArrowTextLink to={withRedirect(paths.login, target)}>Ik heb al een account</ArrowTextLink>
      </Actions>
    </section>
  );
}
