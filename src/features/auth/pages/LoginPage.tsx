import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { paths, readRedirect, withRedirect } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { parentLandingPage } from '../../activities/parentLanding';
import { TextField } from '../../../shared/ui/FormFields';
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
 * BPMN process 2: "Enter email and password on the log in page". One form for parents, clubs and
 * administrators: the Backend knows from the email which account it is, and the page then opens
 * that role's start page.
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
      navigate(paths.changePassword);
      return;
    }
    const target = readRedirect(searchParams, startPageFor(account));
    navigate(account.role === 'parent' ? await parentLandingPage(target) : target);
  }

  return (
    <section>
      <h1>Inloggen</h1>
      <form onSubmit={handleSubmit}>
        <TextField
          label="E-mail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldError(error, 'email')}
          required
        />
        <TextField
          label="Wachtwoord"
          type="password"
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
      <p>
        Nog geen account? Ouders kunnen zich gratis{' '}
        <Link to={withRedirect(paths.signup, readRedirect(searchParams, paths.activities))}>
          aanmelden
        </Link>
        . Een sportclub krijgt een account van de beheerder.
      </p>
    </section>
  );
}
