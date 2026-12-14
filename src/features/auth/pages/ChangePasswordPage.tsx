import type { FormEvent } from 'react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { paths } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import { SignupPrompt } from '../SignupPrompt';
import { authApi } from '../api';
import { useAuth } from '../useAuth';

/**
 * For every role. A club representative lands here after the first login, because the
 * administrator chose a temporary password (Backend docs/auth.md, "Temporary passwords"), and then
 * goes on to the club dashboard. Anyone else, also a representative who changes their own password
 * later, stays here and sees that the password was changed.
 */
export function ChangePasswordPage() {
  const { account, initializing, refresh } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  // The key of the visit where the password was saved. Clicking "Wachtwoord" in the header again is
  // a new visit with a new key, so the form comes back; a flag that stayed true would hide it.
  const [changedAtKey, setChangedAtKey] = useState<string>();
  const changed = changedAtKey === location.key;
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
    if (!(await submit())) return;
    // Only a temporary password blocks the club pages; with that gone, the dashboard is the next step.
    if (mustChange) {
      navigate(paths.club);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setChangedAtKey(location.key);
  }

  if (changed) {
    return (
      <section>
        <h1>Wachtwoord wijzigen</h1>
        <Panel role="status">
          <p>Je nieuwe wachtwoord is opgeslagen. Gebruik het de volgende keer dat je inlogt.</p>
        </Panel>
        <Actions>
          {account.role === 'administrator' && (
            <ArrowLink to={paths.adminActivities}>Naar de activiteiten</ArrowLink>
          )}
          {account.role === 'club_representative' && (
            <ArrowLink to={paths.club}>Naar mijn club</ArrowLink>
          )}
          {account.role === 'parent' && <ArrowLink to={paths.profile}>Naar mijn profiel</ArrowLink>}
        </Actions>
      </section>
    );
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
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={fieldError(error, 'currentPassword')}
          required
        />
        <TextField
          label="Nieuw wachtwoord (minstens 8 tekens)"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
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
