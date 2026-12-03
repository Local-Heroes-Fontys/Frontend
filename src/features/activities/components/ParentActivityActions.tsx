import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { toOptionalNumber } from '../../../shared/lib/forms';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Card } from '../../../shared/ui/Card';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { SelectField } from '../../../shared/ui/form';
import type { Child } from '../../children/api';
import { childLabel, childrenApi } from '../../children/api';
import { interestsApi } from '../../interests/api';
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
 * the club will contact them".
 */
function ShowInterest({ activityId, childList }: { activityId: number; childList: Child[] }) {
  const [childId, setChildId] = useState('');
  const [sent, setSent] = useState(false);
  const { submit, submitting, error } = useSubmit(async () => {
    await interestsApi.create(activityId, toOptionalNumber(childId) ?? null);
    return true;
  });

  if (sent) {
    return (
      <p>
        De club neemt contact met je op. Je ziet de status bij{' '}
        <Link to={paths.myInterests}>mijn interesses</Link>.
      </p>
    );
  }
  return (
    <div>
      {childList.length > 0 && (
        <SelectField
          label="Voor"
          value={childId}
          options={childOptions(childList, 'Geen kind kiezen')}
          onChange={(e) => setChildId(e.target.value)}
        />
      )}
      <p>
        De club krijgt je e-mail en (als je ze hebt ingevuld) je naam en telefoon, en van je kind de
        naam, leeftijd en favoriete sporten. <Link to={paths.profile}>Gegevens aanpassen</Link>
      </p>
      <button
        type="button"
        disabled={submitting}
        onClick={async () => setSent(Boolean(await submit()))}
      >
        Toon interesse
      </button>
      <ErrorMessage error={error} />
    </div>
  );
}
