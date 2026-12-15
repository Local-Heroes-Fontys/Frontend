import { COST_FREQUENCY_LABELS, toOptions } from '../../../shared/lib/labels';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import type { CostFrequency } from '../../activities/types';
import type { ActivityFormValues } from '../activityForm';
import { fieldMessage, NEW_COST } from '../activityForm';
import type { StepProblems } from '../activityFormChecks';
import { ListEditor } from './ListEditor';

interface Props {
  values: ActivityFormValues;
  onChange: (values: ActivityFormValues) => void;
  error: unknown;
  /** The form's own messages for this step (activityFormChecks). */
  problems: StepProblems;
}

/** Step 3 of the activity form: what it costs, each item with how often (empty = free). */
export function ActivityCostFields({ values, onChange, error, problems }: Props) {
  const err = (field: string) => fieldMessage(problems, error, field);

  return (
    <ListEditor
      legend="Kosten (leeg = gratis)"
      itemLegend="Kostenpost"
      items={values.costItems}
      onChange={(costItems) => onChange({ ...values, costItems })}
      newItem={NEW_COST}
      error={error}
      errorField="costItems"
      message={problems.costItems}
      renderItem={(item, update, index) => (
        <>
          <TextField
            label="Soort (bijv. Contributie)"
            required
            value={item.type}
            onChange={(e) => update({ type: e.target.value })}
            error={err(`costItems.${index}.type`)}
          />
          {/* Kept as text: amounts are exact strings like "12.50", never JavaScript numbers. */}
          <TextField
            label="Bedrag (€)"
            inputMode="decimal"
            required
            value={item.amount}
            onChange={(e) => update({ amount: e.target.value })}
            error={err(`costItems.${index}.amount`)}
          />
          <SelectField
            label="Hoe vaak"
            value={item.frequency}
            options={toOptions(COST_FREQUENCY_LABELS)}
            onChange={(e) => update({ frequency: e.target.value as CostFrequency })}
          />
        </>
      )}
    />
  );
}
