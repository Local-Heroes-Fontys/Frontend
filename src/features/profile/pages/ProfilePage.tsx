import type { FormEvent } from 'react';
import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextField } from '../../../shared/ui/form';
import { useAuth } from '../../auth/useAuth';
import { ChildrenSection } from '../../children/components/ChildrenSection';
import type { Profile } from '../api';
import { profileApi } from '../api';

/**
 * The parent's profile: the children (BPMN: a child is added after sign-up or here) and the
 * contact details a club sees after the parent shows interest.
 */
export function ProfilePage() {
  const profile = useAsync(profileApi.get, 'profile');
  return (
    <>
      <h1>Mijn profiel</h1>
      <ChildrenSection />
      <section>
        <h2>Mijn contactgegevens</h2>
        <AsyncContent state={profile}>{(loaded) => <ProfileForm profile={loaded} />}</AsyncContent>
      </section>
    </>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { refresh } = useAuth();
  const [name, setName] = useState(profile.name ?? '');
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [saved, setSaved] = useState(false);
  const { submit, submitting, error } = useSubmit(async () => {
    await profileApi.update({ name: blankToNull(name), phone: blankToNull(phone) });
    await refresh();
    return true;
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaved(Boolean(await submit()));
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>E-mail: {profile.email}</p>
      <p>Een club ziet deze gegevens als je interesse toont, zodat de club contact kan opnemen.</p>
      <TextField
        label="Naam (optioneel)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError(error, 'name')}
      />
      <TextField
        label="Telefoon (optioneel)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={fieldError(error, 'phone')}
      />
      <ErrorMessage error={error} />
      {saved && <p>Opgeslagen.</p>}
      <button type="submit" disabled={submitting}>
        Opslaan
      </button>
    </form>
  );
}
