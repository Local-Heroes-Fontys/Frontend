import type { FormEvent } from 'react';
import { useState } from 'react';

import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { MONTH_LABELS } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { CheckboxField, OptionalMark, SelectField, TextField } from '../../../shared/ui/FormFields';
import { useSports } from '../../sports/api';
import type { Child, ChildInput } from '../api';

interface Props {
  /** The child to edit; empty for a new child. */
  initial?: Child;
  submitLabel: string;
  onSubmit: (input: ChildInput) => Promise<unknown>;
  /**
   * Sign-up flow (screens M03 and M04): two short steps instead of one form. Step 1: birth month,
   * birth year and name; step 2: favourite sports, which are optional (save with none ticked).
   */
  stepped?: boolean;
}

/** The fields of step 1; a Backend error on one of them sends the parent back to that step. */
const STEP_ONE_FIELDS = ['birthYear', 'birthMonth', 'name'];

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
export function ChildForm({ initial, submitLabel, onSubmit, stepped = false }: Props) {
  const sports = useSports();
  const [name, setName] = useState(initial?.name ?? '');
  const [birthYear, setBirthYear] = useState(String(initial?.birthYear ?? ''));
  const [birthMonth, setBirthMonth] = useState(String(initial?.birthMonth ?? ''));
  const [sportIds, setSportIds] = useState<number[]>(
    initial?.favouriteSports.map((sport) => sport.id) ?? [],
  );
  const [step, setStep] = useState<1 | 2>(1);
  const { submit, submitting, error } = useSubmit(async (input: ChildInput) => {
    try {
      await onSubmit(input);
    } catch (err) {
      if (stepped && STEP_ONE_FIELDS.some((field) => fieldError(err, field))) setStep(1);
      throw err;
    }
  });

  function toggleSport(id: number, checked: boolean) {
    setSportIds((current) => (checked ? [...current, id] : current.filter((s) => s !== id)));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // In step 1 the browser has checked the required fields; the Backend checks the rest on save.
    if (stepped && step === 1) {
      setStep(2);
      return;
    }
    void submit({
      name: blankToNull(name),
      birthYear: Number(birthYear),
      birthMonth: Number(birthMonth),
      favouriteSportIds: sportIds,
    });
  }

  const showBirthAndName = !stepped || step === 1;
  const showSports = !stepped || step === 2;

  return (
    <form onSubmit={handleSubmit}>
      {stepped && <Eyebrow>Stap {step} van 2</Eyebrow>}
      {showBirthAndName && (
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
      )}
      {showSports && (
        <fieldset>
          <legend>
            Welke sporten vindt je kind leuk?
            <OptionalMark />
          </legend>
          <p>
            Kies er één of meer, dan laten we activiteiten van deze sporten zien. Je mag dit ook
            leeg laten.
          </p>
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
      )}
      {showBirthAndName && (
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
      )}
      <ErrorMessage error={error} />
      {stepped && step === 1 ? (
        <button type="submit">Volgende: sporten</button>
      ) : (
        <Actions>
          <button type="submit" disabled={submitting}>
            {submitLabel}
          </button>
          {/* No "Overslaan" here: the sports are optional, and skipping the whole child is the
              page's own link. Two "skip" buttons that did different things confused parents. */}
          {stepped && (
            <button type="button" disabled={submitting} onClick={() => setStep(1)}>
              Terug
            </button>
          )}
        </Actions>
      )}
    </form>
  );
}
