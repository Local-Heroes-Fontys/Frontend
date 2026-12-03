import type { FormEvent } from 'react';
import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { FUND_APPLICANT_LABELS, toOptions } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { SelectField, TextAreaField, TextField } from '../../../shared/ui/FormFields';
import type { Fund, FundInput } from '../../funds/api';
import { fundsApi } from '../../funds/api';

const EMPTY_FUND: FundInput = {
  name: '',
  description: '',
  applicant: 'CONTACT_PERSON',
  applicationLink: '',
};

/** The financial help parents see on the Jeugdfonds page and after the questionnaire. */
export function AdminFundsPage() {
  const funds = useAsync(fundsApi.list, 'funds');
  const [editing, setEditing] = useState<Fund>();
  const remove = useSubmit(async (id: number) => {
    await fundsApi.remove(id);
    funds.reload();
  });

  function saved() {
    setEditing(undefined);
    funds.reload();
  }

  return (
    <section>
      <h1>Fondsen</h1>
      <ErrorMessage error={remove.error} />
      <AsyncContent state={funds}>
        {(list) => (
          <ul>
            {list.map((fund) => (
              <li key={fund.id}>
                {fund.name} ({FUND_APPLICANT_LABELS[fund.applicant]}){' '}
                <button type="button" onClick={() => setEditing(fund)}>
                  Wijzigen
                </button>{' '}
                <button
                  type="button"
                  disabled={remove.submitting}
                  onClick={() => {
                    if (confirm(`"${fund.name}" verwijderen?`)) void remove.submit(fund.id);
                  }}
                >
                  Verwijderen
                </button>
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>

      <h2>{editing ? `"${editing.name}" wijzigen` : 'Nieuw fonds'}</h2>
      {/* The key resets the form when another fund is picked. */}
      <FundForm
        key={editing?.id ?? 'new'}
        initial={editing}
        onSaved={saved}
        onCancel={editing ? () => setEditing(undefined) : undefined}
      />
    </section>
  );
}

interface FundFormProps {
  initial?: Fund;
  onSaved: () => void;
  onCancel?: () => void;
}

function FundForm({ initial, onSaved, onCancel }: FundFormProps) {
  const [values, setValues] = useState<FundInput>(() =>
    initial
      ? {
          name: initial.name,
          description: initial.description,
          applicant: initial.applicant,
          applicationLink: initial.applicationLink,
        }
      : EMPTY_FUND,
  );
  const { submit, submitting, error } = useSubmit((input: FundInput) =>
    initial ? fundsApi.update(initial.id, input) : fundsApi.create(input),
  );
  const set = <K extends keyof FundInput>(field: K, value: FundInput[K]) =>
    setValues((current) => ({ ...current, [field]: value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await submit(values)) {
      setValues(EMPTY_FUND);
      onSaved();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="Naam"
        value={values.name}
        onChange={(e) => set('name', e.target.value)}
        error={fieldError(error, 'name')}
        required
      />
      <TextAreaField
        label="Omschrijving"
        required
        value={values.description}
        onChange={(value) => set('description', value)}
        error={fieldError(error, 'description')}
      />
      <SelectField
        label="Wie vraagt aan"
        value={values.applicant}
        options={toOptions(FUND_APPLICANT_LABELS)}
        onChange={(e) => set('applicant', e.target.value as FundInput['applicant'])}
      />
      <TextField
        label="Link om aan te vragen"
        type="url"
        value={values.applicationLink}
        onChange={(e) => set('applicationLink', e.target.value)}
        error={fieldError(error, 'applicationLink')}
        required
      />
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        Opslaan
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel}>
          Annuleren
        </button>
      )}
    </form>
  );
}
