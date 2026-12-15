import { Fragment } from 'react';

import { formatEuro } from '../../../shared/lib/format';
import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import type { Sport } from '../../sports/api';
import type { ActivityFormValues } from '../activityForm';
import { STEPS } from '../activityForm';

interface Props {
  values: ActivityFormValues;
  sports: Sport[];
  /** Opens a step again to change something. */
  onEdit: (step: number) => void;
}

/** Step 4 of the activity form: everything at a glance, each part with a way back to its step. */
export function ActivitySummary({ values, sports, onEdit }: Props) {
  const sportName = sports.find((sport) => String(sport.id) === values.sportId)?.name ?? '';

  return (
    <>
      <p>
        Klopt alles? Na het versturen beoordeelt de beheerder de activiteit. Tot die tijd zien
        ouders haar niet.
      </p>
      <section>
        <h3>{STEPS[0].title}</h3>
        <dl>
          <dt>Naam</dt>
          <dd>{values.name}</dd>
          <dt>Sport</dt>
          <dd>{sportName}</dd>
          <dt>Leeftijd</dt>
          <dd>
            {values.minAge}-{values.maxAge} jaar
          </dd>
          <dt>Omschrijving</dt>
          <dd>{values.description}</dd>
        </dl>
        <EditStepButton step={1} onEdit={onEdit} />
      </section>
      <section>
        <h3>{STEPS[1].title}</h3>
        <dl>
          <dt>Waar</dt>
          <dd>
            {LOCATION_TYPE_LABELS[values.locationType]}, {values.location}
          </dd>
          <dt>Wanneer</dt>
          <dd>
            {values.schedules
              .map((slot) => `${WEEKDAY_LABELS[slot.dayOfWeek]} ${slot.startTime}-${slot.endTime}`)
              .join(', ')}
          </dd>
        </dl>
        <EditStepButton step={2} onEdit={onEdit} />
      </section>
      <section>
        <h3>{STEPS[2].title}</h3>
        {values.costItems.length === 0 ? (
          <p>Gratis</p>
        ) : (
          // Each item with its own frequency; never one total (Backend docs/activities.md).
          <dl>
            {values.costItems.map((item, index) => (
              <Fragment key={index}>
                <dt>{item.type}</dt>
                <dd>
                  {formatEuro(item.amount)} {COST_FREQUENCY_LABELS[item.frequency].toLowerCase()}
                </dd>
              </Fragment>
            ))}
          </dl>
        )}
        <EditStepButton step={3} onEdit={onEdit} />
      </section>
    </>
  );
}

function EditStepButton({ step, onEdit }: { step: number; onEdit: (step: number) => void }) {
  return (
    <Actions>
      <button type="button" onClick={() => onEdit(step)}>
        Wijzig {STEPS[step - 1].title.toLowerCase()}
      </button>
    </Actions>
  );
}
