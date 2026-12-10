import type { FormEvent } from 'react';
import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import { WithAside } from '../../../shared/ui/WithAside';
import { useAuth } from '../../auth/useAuth';
import { ChildrenSection } from '../../children/components/ChildrenSection';
import type { Profile } from '../api';
import { profileApi } from '../api';

/**
 * The parent's account overview: the children (BPMN: a child is added after sign-up or here) and
 * the contact details a club sees after the parent shows interest.
 */
export function ProfilePage() {
  const profile = useAsync(profileApi.get, 'profile');
  return (
    <section>
      <h1>Mijn profiel en kinderen</h1>
      <p>Hier beheer je je kinderen en je contactgegevens.</p>
      <ChildrenSection />
      <h2>Mijn contactgegevens</h2>
      <AsyncContent state={profile}>{(loaded) => <ProfileForm profile={loaded} />}</AsyncContent>
    </section>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { refresh } = useAuth();
  const [name, setName] = useState(profile.name ?? '');
  const [phone, setPhone] = useState(profile.phone ?? '');
  // What was last saved: the message shows only while the fields still hold exactly that, so typing
  // during or after a save (unsaved changes) hides it.
  const [savedValues, setSavedValues] = useState<{ name: string; phone: string }>();
  const saved = savedValues?.name === name && savedValues.phone === phone;
  const { submit, submitting, error } = useSubmit(async () => {
    await profileApi.update({ name: blankToNull(name), phone: blankToNull(phone) });
    await refresh();
    return true;
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const sent = { name, phone };
    if (await submit()) setSavedValues(sent);
  }

  return (
    <WithAside
      aside={
        <Panel as="aside" tone="outline">
          <h3>Wat krijgt een club?</h3>
          <p>
            Als je interesse toont in een activiteit, krijgt de club altijd je e-mail, zodat de club
            contact kan opnemen. Je naam en telefoonnummer krijgt de club alleen als je ze hier
            invult.
          </p>
        </Panel>
      }
    >
      <form onSubmit={handleSubmit}>
        <TextField label="E-mail (van je account)" type="email" value={profile.email} readOnly />
        <TextField
          label="Naam"
          optional
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldError(error, 'name')}
        />
        <TextField
          label="Telefoon"
          optional
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={fieldError(error, 'phone')}
        />
        <ErrorMessage error={error} />
        {saved && <p role="status">Je contactgegevens zijn opgeslagen.</p>}
        <button type="submit" disabled={submitting}>
          Opslaan
        </button>
      </form>
    </WithAside>
  );
}
