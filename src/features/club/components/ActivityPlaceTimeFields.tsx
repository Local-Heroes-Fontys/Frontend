import { LOCATION_TYPE_LABELS, WEEKDAY_LABELS, toOptions } from '../../../shared/lib/labels';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import type { LocationType, Weekday } from '../../activities/types';
import type { ActivityFormValues } from '../activityForm';
import { fieldMessage, NEW_SLOT } from '../activityForm';
import type { StepProblems } from '../activityFormChecks';
import { ListEditor } from './ListEditor';

interface Props {
  values: ActivityFormValues;
  onChange: (values: ActivityFormValues) => void;
  error: unknown;
  /** The form's own messages for this step (activityFormChecks). */
  problems: StepProblems;
}

/** Step 2 of the activity form: where it is and on which days and times. */
export function ActivityPlaceTimeFields({ values, onChange, error, problems }: Props) {
  const set = (patch: Partial<ActivityFormValues>) => onChange({ ...values, ...patch });
  const err = (field: string) => fieldMessage(problems, error, field);

  return (
    <>
      <SelectField
        label="Binnen of buiten"
        value={values.locationType}
        options={toOptions(LOCATION_TYPE_LABELS)}
        onChange={(e) => set({ locationType: e.target.value as LocationType })}
      />
      <TextField
        label="Locatie"
        value={values.location}
        onChange={(e) => set({ location: e.target.value })}
        error={err('location')}
        required
      />

      <ListEditor
        legend="Tijden (minstens één)"
        itemLegend="Tijd"
        items={values.schedules}
        onChange={(schedules) => set({ schedules })}
        newItem={NEW_SLOT}
        error={error}
        errorField="schedules"
        message={problems.schedules}
        renderItem={(slot, update, index) => (
          <>
            <SelectField
              label="Dag"
              value={slot.dayOfWeek}
              options={toOptions(WEEKDAY_LABELS)}
              onChange={(e) => update({ dayOfWeek: e.target.value as Weekday })}
            />
            <TextField
              label="Van"
              type="time"
              required
              value={slot.startTime}
              onChange={(e) => update({ startTime: e.target.value })}
              error={err(`schedules.${index}.startTime`)}
            />
            <TextField
              label="Tot"
              type="time"
              required
              value={slot.endTime}
              onChange={(e) => update({ endTime: e.target.value })}
              error={err(`schedules.${index}.endTime`)}
            />
          </>
        )}
      />
    </>
  );
}
