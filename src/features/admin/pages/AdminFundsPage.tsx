import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { FUND_APPLICANT_LABELS, toOptions } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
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
  // The fund that was just saved: the form empties itself again, so say that it worked.
  const [saved, setSaved] = useState<Fund>();
  const remove = useSubmit(async (id: number) => {
    await fundsApi.remove(id);
    // A deleted fund can't be saved any more: the form goes back to "Nieuw fonds", and a message
    // that it was saved would be out of date.
    setEditing((current) => (current?.id === id ? undefined : current));
    setSaved((current) => (current?.id === id ? undefined : current));
    funds.reload();
  });

  // "Wijzigen" on a card fills the form below the list: go to it, as the activity form goes to
  // each new step's title, so the administrator (and a screen reader) sees what changed.
  const formTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!editing) return;
    formTitle.current?.focus({ preventScroll: true });
    formTitle.current?.scrollIntoView({ block: 'start' }); // index.css's scroll-padding: below the header
  }, [editing]);

  function handleSaved(fund: Fund) {
    setEditing(undefined);
    setSaved(fund);
    funds.reload();
  }

  function edit(fund: Fund) {
    setSaved(undefined);
    setEditing(fund);
  }

  return (
    <section>
      <h1>Fondsen</h1>
      <p>
        Ouders zien deze fondsen op de pagina over het Jeugdfonds en na de check. Een wijziging is
        meteen zichtbaar.
      </p>
      <ErrorMessage error={remove.error} />
      <AsyncContent state={funds}>
        {(list) =>
          list.length === 0 ? (
            <p>Er zijn nog geen fondsen.</p>
          ) : (
            // The same card as the parent's FundList, with the administrator's actions below.
            <ul className="md:grid-cols-2">
              {list.map((fund) => (
                <li key={fund.id}>
                  <hgroup>
                    <Eyebrow>{FUND_APPLICANT_LABELS[fund.applicant]}</Eyebrow>
                    <h3>{fund.name}</h3>
                  </hgroup>
                  <p>{fund.description}</p>
                  <p>
                    <a href={fund.applicationLink} target="_blank" rel="noreferrer">
                      Link om aan te vragen
                      <span className="sr-only"> (opent een andere website)</span>
                    </a>
                  </p>
                  <footer>
                    <button type="button" onClick={() => edit(fund)}>
                      Wijzigen
                    </button>
                    <button
                      type="button"
                      disabled={remove.submitting}
                      onClick={() => {
                        if (confirm(`"${fund.name}" verwijderen?`)) void remove.submit(fund.id);
                      }}
                    >
                      Verwijderen
                    </button>
                  </footer>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncContent>

      <h2 ref={formTitle} tabIndex={-1}>
        {editing ? `"${editing.name}" wijzigen` : 'Nieuw fonds'}
      </h2>
      {saved && <p role="status">„{saved.name}” is opgeslagen. Ouders zien het meteen.</p>}
      {/* The key resets the form when another fund is picked. */}
      <FundForm
        key={editing?.id ?? 'new'}
        initial={editing}
        onSaved={handleSaved}
        onCancel={editing ? () => setEditing(undefined) : undefined}
      />
    </section>
  );
}

interface FundFormProps {
  initial?: Fund;
  onSaved: (fund: Fund) => void;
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
    const fund = await submit(values);
    if (fund) {
      setValues(EMPTY_FUND);
      onSaved(fund);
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
      <Actions>
        <button type="submit" disabled={submitting}>
          Opslaan
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Annuleren
          </button>
        )}
      </Actions>
    </form>
  );
}
