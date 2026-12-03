import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { paths, readRedirect, withRedirect } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextField } from '../../../shared/ui/form';
import { useAuth } from '../useAuth';

/**
 * BPMN process 2: sign-up is email and password first ("free, explains how data is kept safe").
 * Name and phone are optional; the club only sees them after the parent shows interest. Afterwards
 * the parent may add a child (optional step), then goes back to where they started.
 */
export function SignupPage() {
  const { signupParent } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '', name: '', phone: '' });
  const { submit, submitting, error } = useSubmit(signupParent);

  const update = (field: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const account = await submit({
      email: form.email,
      password: form.password,
      name: blankToNull(form.name),
      phone: blankToNull(form.phone),
    });
    if (account) {
      navigate(withRedirect(paths.signupChildStep, readRedirect(searchParams, paths.activities)));
    }
  }

  return (
    <section>
      <h1>Account aanmaken</h1>
      <p>Gratis. We bewaren zo weinig mogelijk gegevens (TODO: tekst over privacy).</p>
      <form onSubmit={handleSubmit}>
        <TextField
          label="E-mail"
          type="email"
          value={form.email}
          onChange={(e) => update('email')(e.target.value)}
          error={fieldError(error, 'email')}
          required
        />
        <TextField
          label="Wachtwoord (minstens 8 tekens)"
          type="password"
          value={form.password}
          onChange={(e) => update('password')(e.target.value)}
          error={fieldError(error, 'password')}
          required
        />
        <TextField
          label="Naam (optioneel)"
          value={form.name}
          onChange={(e) => update('name')(e.target.value)}
          error={fieldError(error, 'name')}
        />
        <TextField
          label="Telefoon (optioneel)"
          value={form.phone}
          onChange={(e) => update('phone')(e.target.value)}
          error={fieldError(error, 'phone')}
        />
        <ErrorMessage error={error} />
        <button type="submit" disabled={submitting}>
          Account aanmaken
        </button>
      </form>
    </section>
  );
}
