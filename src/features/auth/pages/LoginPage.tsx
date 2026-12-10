import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { paths, readRedirect, withRedirect } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { parentLandingPage } from '../../activities/parentLanding';
import { TextField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import { WithAside } from '../../../shared/ui/WithAside';
import type { Account } from '../types';
import { useAuth } from '../useAuth';

/** Where each role starts after logging in, unless the login came from a page that sent it here. */
function startPageFor(account: Account): string {
  if (account.role === 'club_representative') {
    return account.mustChangePassword ? paths.changePassword : paths.club;
  }
  if (account.role === 'administrator') return paths.adminActivities;
  return paths.activities;
}

/**
 * BPMN process 2 (flow screen M09): "Enter email and password on the log in page". One form for
 * parents, clubs and administrators: the Backend knows from the email which account it is, and the
 * page then opens that role's start page.
 */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { submit, submitting, error } = useSubmit(login);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const account = await submit({ email, password });
    if (!account) return;
    // A temporary password has to be changed first, whatever page the login came from.
    const mustChange = account.role === 'club_representative' && account.mustChangePassword;
    if (mustChange) {
      navigate(paths.changePassword, { replace: true });
      return;
    }
    const target = readRedirect(searchParams, startPageFor(account));
    // Replace the login page in the history, so the back button doesn't show the form again.
    navigate(account.role === 'parent' ? await parentLandingPage(target) : target, {
      replace: true,
    });
  }

  return (
    <section>
      <h1>Inloggen</h1>
      <p>Log in met het e-mailadres en wachtwoord van je account.</p>
      <WithAside
        aside={
          <Panel as="aside" tone="outline">
            <h2>Nog geen account?</h2>
            <p>
              Met een gratis account zie je alle activiteiten en laat je een club weten dat je kind
              wil meedoen.
            </p>
            <p>
              <Link to={withRedirect(paths.signup, readRedirect(searchParams, paths.activities))}>
                Maak een gratis account
              </Link>
            </p>
            <p>Een sportclub krijgt een account van de beheerder.</p>
          </Panel>
        }
      >
        <form onSubmit={handleSubmit}>
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldError(error, 'email')}
            required
          />
          <TextField
            label="Wachtwoord"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldError(error, 'password')}
            required
          />
          <ErrorMessage error={error} />
          <button type="submit" disabled={submitting}>
            Inloggen
          </button>
        </form>
      </WithAside>
    </section>
  );
}
