import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError, toOptionalNumber } from '../../../shared/lib/forms';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Card } from '../../../shared/ui/Card';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { SelectField, TextField } from '../../../shared/ui/form';
import { useAccountOfRole, useAuth } from '../../auth/useAuth';
import type { Child } from '../../children/api';
import { childLabel, childrenApi } from '../../children/api';
import { interestsApi } from '../../interests/api';
import { profileApi } from '../../profile/api';
import { savedActivitiesApi } from '../../savedActivities/api';

/** What a parent can do with an activity: save it for a child, and show interest. */
export function ParentActivityActions({ activityId }: { activityId: number }) {
  const children = useAsync(childrenApi.list, 'children');
  return (
    <AsyncContent state={children}>
      {(list) => (
        <section>
          <h2>Wat wil je doen?</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Bewaren voor later">
              {list.length > 0 ? (
                <SaveForChild activityId={activityId} childList={list} />
              ) : (
                <p>
                  <Link to={paths.newChild}>Voeg een kind toe</Link> om activiteiten per kind te
                  bewaren.
                </p>
              )}
            </Card>
            <Card title="Interesse tonen">
              <ShowInterest activityId={activityId} childList={list} />
            </Card>
          </div>
        </section>
      )}
    </AsyncContent>
  );
}

function childOptions(childList: Child[], emptyLabel?: string) {
  const options = childList.map((child) => ({ value: String(child.id), label: childLabel(child) }));
  return emptyLabel ? [{ value: '', label: emptyLabel }, ...options] : options;
}

function SaveForChild({ activityId, childList }: { activityId: number; childList: Child[] }) {
  const [childId, setChildId] = useState(String(childList[0].id));
  const [saved, setSaved] = useState(false);
  const { submit, submitting, error } = useSubmit(async () => {
    await savedActivitiesApi.save(Number(childId), activityId);
    return true;
  });

  return (
    <div>
      <SelectField
        label="Opslaan voor"
        value={childId}
        options={childOptions(childList)}
        onChange={(e) => {
          setChildId(e.target.value);
          setSaved(false);
        }}
      />
      <button
        type="button"
        disabled={submitting}
        onClick={async () => setSaved(Boolean(await submit()))}
      >
        Opslaan
      </button>
      {saved && <span> Opgeslagen.</span>}
      <ErrorMessage error={error} />
    </div>
  );
}

/**
 * BPMN: "Click 'Show interest'" -> "Send the parent's contact info to the club and tell the parent
 * the club will contact them". The club always gets the account's email, so it can always reach the
 * parent; the name and phone are optional extras, filled in from the profile. Changes are saved to
 * the profile first, so the club gets them with the interest and the parent doesn't have to type
 * them again next time.
 */
function ShowInterest({ activityId, childList }: { activityId: number; childList: Child[] }) {
  const parent = useAccountOfRole('parent');
  const { refresh } = useAuth();
  const [childId, setChildId] = useState('');
  const [name, setName] = useState(parent?.name ?? '');
  const [phone, setPhone] = useState(parent?.phone ?? '');
  const [sent, setSent] = useState(false);
  const { submit, submitting, error } = useSubmit(async () => {
    const contact = { name: blankToNull(name), phone: blankToNull(phone) };
    if (contact.name !== parent?.name || contact.phone !== parent?.phone) {
      await profileApi.update(contact);
      await refresh();
    }
    await interestsApi.create(activityId, toOptionalNumber(childId) ?? null);
    return true;
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSent(Boolean(await submit()));
  }

  if (sent) {
    return (
      <p>
        Gelukt! De club neemt contact met je op via {phone ? 'telefoon of e-mail' : 'e-mail'}. Je ziet de status bij{' '}
        <Link to={paths.myInterests}>mijn interesses</Link>.
      </p>
    );
  }
  return (
    <form onSubmit={handleSubmit}>
      <p>De club neemt contact met je op. Controleer je gegevens:</p>
      {/* Shown, not editable: the email is the account's login and always goes to the club. */}
      <TextField
        label="Je e-mail (van je account, altijd gedeeld met de club)"
        type="email"
        value={parent?.email ?? ''}
        readOnly
      />
      {childList.length > 0 && (
        <SelectField
          label="Voor welk kind?"
          optional
          value={childId}
          options={childOptions(childList, 'Geen kind kiezen')}
          onChange={(e) => setChildId(e.target.value)}
        />
      )}
      <TextField
        label="Je naam"
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError(error, 'name')}
        optional
      />
      <TextField
        label="Je telefoonnummer (bijv. 06 1234 5678)"
        type="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={fieldError(error, 'phone')}
        optional
      />
      <p className="text-sm text-gray-600">
        De club krijgt altijd je e-mail. Je naam en telefoonnummer alleen als je ze invult, en van je
        kind (als je er een kiest) de naam en leeftijd. Je naam en telefoonnummer worden bewaard in{' '}
        <Link to={paths.profile}>je profiel</Link>.
      </p>
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        Toon interesse
      </button>
    </form>
  );
}
