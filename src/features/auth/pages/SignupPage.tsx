import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { paths, readRedirect, withRedirect } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { CheckboxField, TextField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import { WithAside } from '../../../shared/ui/WithAside';
import { ACCOUNT_CREATED } from '../accountCreated';
import { useAuth } from '../useAuth';

/**
 * BPMN process 2, step 1 (flow screen M10): "Show the sign-up page (free, explains how data is kept
 * safe)" -> "Enter email and password and accept the privacy statement". Only what an account
 * needs; the child is the next step and the contact details for clubs are on the profile page.
 */
export function SignupPage() {
  const { signupParent } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const back = readRedirect(searchParams, paths.activities);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const { submit, submitting, error } = useSubmit(signupParent);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const account = await submit({ email, password, name: null, phone: null });
    // Replace the form in the history: the account exists now, so going back to it makes no sense.
    if (account) {
      navigate(withRedirect(paths.signupChildStep, back), {
        replace: true,
        state: ACCOUNT_CREATED,
      });
    }
  }

  return (
    <section>
      <h1>Account aanmaken</h1>
      <p>
        Een account is gratis. We vragen alleen je e-mailadres en een wachtwoord. Daarna kun je, als
        je wilt, je kind toevoegen, zodat je activiteiten ziet die passen.
      </p>
      <WithAside
        aside={
          <Panel as="aside" tone="outline">
            <h2>Zo gaan we met je gegevens om</h2>
            {/* TODO(privacy): the real privacy statement. The Backend doesn't store the acceptance
                yet. */}
            <ul className="plain-list">
              <li>
                We bewaren zo weinig mogelijk: van je kind alleen geboortemaand en -jaar, nooit de
                dag.
              </li>
              <li>Een club ziet je gegevens pas als jij interesse toont in een activiteit.</li>
              <li>Je wachtwoord wordt versleuteld opgeslagen.</li>
            </ul>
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
            label="Wachtwoord (minstens 8 tekens)"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldError(error, 'password')}
            required
          />
          <CheckboxField
            label="Ik heb de privacyverklaring gelezen en ga akkoord"
            checked={privacyAccepted}
            onChange={setPrivacyAccepted}
          />
          <ErrorMessage error={error} />
          <button type="submit" disabled={submitting || !privacyAccepted}>
            Account aanmaken
          </button>
          <p>
            Heb je al een account? <Link to={withRedirect(paths.login, back)}>Inloggen</Link>
          </p>
        </form>
      </WithAside>
    </section>
  );
}
