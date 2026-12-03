import type { FormEvent } from 'react';
import { useState } from 'react';

import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { MONTH_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { CheckboxField, SelectField, TextField } from '../../../shared/ui/FormFields';
import { useSports } from '../../sports/api';
import type { Child, ChildInput } from '../api';

interface Props {
  /** The child to edit; empty for a new child. */
  initial?: Child;
  submitLabel: string;
  onSubmit: (input: ChildInput) => Promise<unknown>;
}

// Read once when the app loads; only a hint for the input, the Backend checks the real limit.
const CURRENT_YEAR = new Date().getFullYear();

const MONTH_OPTIONS = [
  { value: '', label: 'Kies een maand' },
  ...MONTH_LABELS.map((label, index) => ({ value: String(index + 1), label })),
];

/**
 * BPMN process 2: "Add a child: birth month and year, favourite sports, name (optional)". Used for
 * a new child, for editing, and in the optional step right after sign-up.
 */
export function ChildForm({ initial, submitLabel, onSubmit }: Props) {
  const sports = useSports();
  const [name, setName] = useState(initial?.name ?? '');
  const [birthYear, setBirthYear] = useState(String(initial?.birthYear ?? ''));
  const [birthMonth, setBirthMonth] = useState(String(initial?.birthMonth ?? ''));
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
      <fieldset>
        <legend>Wanneer is je kind geboren?</legend>
        {/* Rule 8 in the Backend: never the day of birth, so the child can't be identified. */}
        <p>
          We vragen alleen de maand en het jaar, niet de dag. Zo weten we de leeftijd van je kind.
        </p>
        <SelectField
          label="Geboortemaand"
          value={birthMonth}
          options={MONTH_OPTIONS}
          onChange={(e) => setBirthMonth(e.target.value)}
          error={fieldError(error, 'birthMonth')}
          required
        />
        <TextField
          label="Geboortejaar (bijv. 2017)"
          type="number"
          min={2000}
          max={CURRENT_YEAR}
          value={birthYear}
          onChange={(e) => setBirthYear(e.target.value)}
          error={fieldError(error, 'birthYear')}
          required
        />
      </fieldset>
      <fieldset>
        <legend>
          Welke sporten vindt je kind leuk?
          <span className="font-normal text-gray-500"> (optioneel)</span>
        </legend>
        <p>Kies er één of meer. Dan laten we activiteiten van deze sporten zien.</p>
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
      <fieldset>
        <legend>Naam</legend>
        <TextField
          label="Naam of bijnaam, zodat je je kinderen uit elkaar houdt"
          optional
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldError(error, 'name')}
        />
      </fieldset>
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        {submitLabel}
      </button>
    </form>
  );
}
