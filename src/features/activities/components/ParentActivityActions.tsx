import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError, toOptionalNumber } from '../../../shared/lib/forms';
import { INTEREST_STATUS_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Card } from '../../../shared/ui/Card';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import { useAccountOfRole, useAuth } from '../../auth/useAuth';
import type { Child } from '../../children/api';
import { childLabel, childrenApi } from '../../children/api';
import { interestsApi } from '../../interests/api';
import { profileApi } from '../../profile/api';
import { savedActivitiesApi } from '../../savedActivities/api';

/**
 * What a parent can do with an activity (flow screens M07 and M15): show interest, the main action,
 * or save it for a child to decide later.
 */
export function ParentActivityActions({ activityId }: { activityId: number }) {
  const children = useAsync(childrenApi.list, 'children');
  return (
    <AsyncContent state={children}>
      {(list) => (
        <section>
          <h2>Past dit bij je kind?</h2>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Card title="Ik heb interesse">
              <ShowInterest activityId={activityId} childList={list} />
            </Card>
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
          </div>
        </section>
      )}
    </AsyncContent>
  );
}

function childOptions(childList: Child[], emptyLabel?: string) {
  const options = childList.map((child) => ({
    value: String(child.id),
    label: childLabel(child, childList),
  }));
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

  // Flow screen M18, "What happens now?": the next steps after showing interest.
  if (sent) {
    return (
      <div role="status">
        <p>
          <strong>Je interesse is verstuurd.</strong> Wat gebeurt er nu?
        </p>
        <ol className="plain-list">
          <li>
            De club neemt contact met je op via {phone ? 'telefoon of e-mail' : 'e-mail'} en spreekt
            een proefles af.
          </li>
          <li>
            Je ziet de status bij je interesses, bijvoorbeeld &quot;
            {INTEREST_STATUS_LABELS.TRIAL_ARRANGED}&quot;.
          </li>
          <li>
            Zijn de kosten een probleem? Kijk of <Link to={paths.jeugdfonds}>het Jeugdfonds</Link>{' '}
            kan helpen.
          </li>
        </ol>
        <p>
          <Link to={paths.myInterests}>Bekijk mijn interesses</Link>
        </p>
      </div>
    );
  }
  return (
    <form onSubmit={handleSubmit}>
      <p>De club neemt contact met je op. Controleer je gegevens:</p>
      {/* Shown, not editable: the email is the account's login and always goes to the club. */}
      <TextField
        label="Je e-mail (van je account)"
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
        label="Je telefoonnummer"
        type="tel"
        // "bijv." so the example doesn't look like a number that is already filled in.
        placeholder="bijv. 06 1234 5678"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={fieldError(error, 'phone')}
        optional
      />
      <p>
        <small>
          De club krijgt je e-mail, en je naam en telefoonnummer als je die invult. Kies je een
          kind, dan krijgt de club ook de naam en leeftijd van je kind. Je naam en telefoonnummer
          worden bewaard in <Link to={paths.profile}>je profiel</Link>.
        </small>
      </p>
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        Verstuur mijn interesse
      </button>
    </form>
  );
}
