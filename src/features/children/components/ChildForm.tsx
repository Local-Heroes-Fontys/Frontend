import type { FormEvent } from 'react';
import { useState } from 'react';

import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { MONTH_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { CheckboxField, SelectField, TextField } from '../../../shared/ui/form';
import { useSports } from '../../sports/api';
import type { Child, ChildInput } from '../api';

interface Props {
  /** The child to edit; empty for a new child. */
  initial?: Child;
  submitLabel: string;
  onSubmit: (input: ChildInput) => Promise<unknown>;
}

const MONTH_OPTIONS = MONTH_LABELS.map((label, index) => ({ value: String(index + 1), label }));

/**
 * BPMN process 2: "Add a child: birth month and year, favourite sports, name (optional)". Used for
 * a new child, for editing, and in the optional step right after sign-up.
 */
export function ChildForm({ initial, submitLabel, onSubmit }: Props) {
  const sports = useSports();
  const [name, setName] = useState(initial?.name ?? '');
  const [birthYear, setBirthYear] = useState(String(initial?.birthYear ?? ''));
  const [birthMonth, setBirthMonth] = useState(String(initial?.birthMonth ?? 1));
  const [sportIds, setSportIds] = useState<number[]>(
    initial?.favouriteSports.map((sport) => sport.id) ?? [],
  );
  const { submit, submitting, error } = useSubmit(onSubmit);

  function toggleSport(id: number, checked: boolean) {
    setSportIds((current) => (checked ? [...current, id] : current.filter((s) => s !== id)));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit({
      name: blankToNull(name),
      birthYear: Number(birthYear),
      birthMonth: Number(birthMonth),
      favouriteSportIds: sportIds,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="Naam (optioneel)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError(error, 'name')}
      />
      <TextField
        label="Geboortejaar"
        type="number"
        value={birthYear}
        onChange={(e) => setBirthYear(e.target.value)}
        error={fieldError(error, 'birthYear')}
        required
      />
      <SelectField
        label="Geboortemaand"
        value={birthMonth}
        options={MONTH_OPTIONS}
        onChange={(e) => setBirthMonth(e.target.value)}
        error={fieldError(error, 'birthMonth')}
      />
      <fieldset>
        <legend>Favoriete sporten (optioneel)</legend>
        <AsyncContent state={sports}>
          {(list) =>
            list.map((sport) => (
              <CheckboxField
                key={sport.id}
                label={sport.name}
                checked={sportIds.includes(sport.id)}
                onChange={(checked) => toggleSport(sport.id, checked)}
              />
            ))
          }
        </AsyncContent>
      </fieldset>
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        {submitLabel}
      </button>
    </form>
  );
}
