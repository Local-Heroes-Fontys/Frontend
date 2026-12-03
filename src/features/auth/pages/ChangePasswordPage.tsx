import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { paths } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextField } from '../../../shared/ui/FormFields';
import { SignupPrompt } from '../SignupPrompt';
import { authApi } from '../api';
import { useAuth } from '../useAuth';

/**
 * For every role. A club representative lands here after the first login, because the
 * administrator chose a temporary password (Backend docs/auth.md, "Temporary passwords").
 */
export function ChangePasswordPage() {
  const { account, initializing, refresh } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const { submit, submitting, error } = useSubmit(async () => {
    await authApi.changePassword({ currentPassword, newPassword });
    await refresh();
    return true;
  });

  // Not behind RequireRole: that would send a representative with a temporary password back here.
  if (initializing) return <p>Laden...</p>;
  if (!account) return <SignupPrompt />;
  const mustChange = account.role === 'club_representative' && account.mustChangePassword;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await submit()) {
      navigate(account?.role === 'club_representative' ? paths.club : paths.home);
    }
  }

  return (
    <section>
      <h1>Wachtwoord wijzigen</h1>
      {mustChange && (
        <p>Je hebt een tijdelijk wachtwoord gekregen. Kies eerst je eigen wachtwoord.</p>
      )}
      <form onSubmit={handleSubmit}>
        <TextField
          label="Huidig wachtwoord"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={fieldError(error, 'currentPassword')}
          required
        />
        <TextField
          label="Nieuw wachtwoord (minstens 8 tekens)"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={fieldError(error, 'newPassword')}
          required
        />
        <ErrorMessage error={error} />
        <button type="submit" disabled={submitting}>
          Opslaan
        </button>
      </form>
    </section>
  );
}
