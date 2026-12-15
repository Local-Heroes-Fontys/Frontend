import { fieldError } from '../../../shared/lib/forms';
import { SelectField, TextAreaField, TextField } from '../../../shared/ui/FormFields';
import type { Sport } from '../../sports/api';
import type { ActivityFormValues } from '../activityForm';
import { fieldMessage } from '../activityForm';
import type { StepProblems } from '../activityFormChecks';

interface Props {
  values: ActivityFormValues;
  onChange: (values: ActivityFormValues) => void;
  error: unknown;
  /** The form's own messages for this step (activityFormChecks). */
  problems: StepProblems;
  sports: Sport[];
}

/** Step 1 of the activity form: what the activity is and for which ages. */
export function ActivityAboutFields({ values, onChange, error, problems, sports }: Props) {
  const set = (patch: Partial<ActivityFormValues>) => onChange({ ...values, ...patch });
  const err = (field: string) => fieldMessage(problems, error, field);

  return (
    <>
      <TextField
        label="Naam"
        value={values.name}
        onChange={(e) => set({ name: e.target.value })}
        error={err('name')}
        required
      />
      <TextAreaField
        label="Omschrijving"
        required
        value={values.description}
        onChange={(description) => set({ description })}
        error={err('description')}
      />
      <SelectField
        label="Sport"
        value={values.sportId}
        options={sports.map((sport) => ({ value: String(sport.id), label: sport.name }))}
        onChange={(e) => set({ sportId: e.target.value })}
        error={fieldError(error, 'sportId')}
      />
      <TextField
        label="Minimum leeftijd"
        type="number"
        value={values.minAge}
        onChange={(e) => set({ minAge: e.target.value })}
        error={err('minAge')}
        required
      />
      <TextField
        label="Maximum leeftijd"
        type="number"
        value={values.maxAge}
        onChange={(e) => set({ maxAge: e.target.value })}
        error={err('maxAge')}
        required
      />
    </>
  );
}
