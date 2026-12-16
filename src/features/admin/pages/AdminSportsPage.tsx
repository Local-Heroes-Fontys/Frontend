import type { FormEvent } from 'react';
import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import { Actions } from '../../../shared/ui/Actions';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextField } from '../../../shared/ui/FormFields';
import { WithAside } from '../../../shared/ui/WithAside';
import type { Sport } from '../../sports/api';
import { sportsApi } from '../../sports/api';

/**
 * The sports list: clubs pick one for each activity, parents pick a child's favourites from it
 * and filter with it. A sport that activities still use can't be deleted (the Backend says 409).
 */
export function AdminSportsPage() {
  const sports = useAsync(sportsApi.list, 'admin-sports');

  return (
    <section>
      <h1>Sporten</h1>
      <p>
        Clubs kiezen een sport voor elke activiteit; ouders kiezen de favoriete sporten van hun kind
        en filteren daarop. Een nieuwe naam is meteen overal zichtbaar.
      </p>
      {/* The list next to the form to add one, so a new sport shows up right beside it. */}
      <WithAside
        aside={
          <section>
            <h2>Sport toevoegen</h2>
            <NewSportForm onSaved={sports.reload} />
          </section>
        }
      >
        <section>
          <h2>Alle sporten</h2>
          <AsyncContent state={sports}>
            {(list) =>
              list.length === 0 ? (
                <p>Nog geen sporten.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Sport</th>
                      <th scope="col">
                        <span className="sr-only">Acties</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((sport) => (
                      <SportRow key={sport.id} sport={sport} onChanged={sports.reload} />
                    ))}
                  </tbody>
                </table>
              )
            }
          </AsyncContent>
        </section>
      </WithAside>
    </section>
  );
}

function NewSportForm({ onSaved }: { onSaved: () => void }) {
  const [name, setName] = useState('');
  const { submit, submitting, error } = useSubmit(sportsApi.create);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await submit(name)) {
      setName('');
      onSaved();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="Naam (bijv. Hockey)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError(error, 'name')}
        required
      />
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        Toevoegen
      </button>
    </form>
  );
}

/** One sport as a table row, or a small form in the row while it is being renamed. */
function SportRow({ sport, onChanged }: { sport: Sport; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(sport.name);
  const rename = useSubmit(sportsApi.rename);
  // Returns true on success: a delete answers 204 without a body, and useSubmit gives undefined
  // for a failure, so the two must be told apart.
  const remove = useSubmit(async (id: number) => {
    await sportsApi.remove(id);
    return true;
  });

  async function handleRename(event: FormEvent) {
    event.preventDefault();
    if (await rename.submit(sport.id, name)) {
      setEditing(false);
      onChanged();
    }
  }

  async function handleRemove() {
    if (!confirm(`Sport "${sport.name}" verwijderen?`)) return;
    // On failure the error (e.g. "used by activities") is shown in the row.
    if (await remove.submit(sport.id)) onChanged();
  }

  if (editing) {
    return (
      <tr>
        <td colSpan={2}>
          <form onSubmit={handleRename}>
            <TextField
              label={`Nieuwe naam voor ${sport.name}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldError(rename.error, 'name')}
              required
            />
            <ErrorMessage error={rename.error} />
            <Actions>
              <button type="submit" disabled={rename.submitting}>
                Opslaan
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setName(sport.name);
                }}
              >
                Annuleren
              </button>
            </Actions>
          </form>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <th scope="row">
        {sport.name}
        {/* E.g. "still used by activities" (409). */}
        <ErrorMessage error={remove.error} />
      </th>
      <td>
        <button type="button" onClick={() => setEditing(true)}>
          Naam wijzigen
        </button>
        <button type="button" disabled={remove.submitting} onClick={() => void handleRemove()}>
          Verwijderen
        </button>
      </td>
    </tr>
  );
}
