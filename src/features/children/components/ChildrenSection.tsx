import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { MONTH_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { childLabel, childrenApi } from '../api';
import type { Child } from '../api';

/**
 * The parent's children on the profile page: add, edit, delete, and per child the saved
 * activities and the activity list filtered for them.
 */
export function ChildrenSection() {
  const children = useAsync(childrenApi.list, 'children');
  const remove = useSubmit(async (id: number) => {
    await childrenApi.remove(id);
    children.reload();
  });

  return (
    <section>
      <h2>Mijn kinderen</h2>
      <p>
        Met de leeftijd en favoriete sporten van je kind laten we activiteiten zien die passen.{' '}
        <Link to={paths.newChild}>Kind toevoegen</Link>
      </p>
      <ErrorMessage error={remove.error} />
      <AsyncContent state={children}>
        {(list) =>
          list.length === 0 ? (
            <p>Nog geen kinderen toegevoegd.</p>
          ) : (
            <ul>
              {list.map((child) => (
                <li key={child.id}>
                  {describe(child)} <Link to={paths.editChild(child.id)}>Wijzigen</Link>{' '}
                  <Link to={paths.activitiesForChild(child.id)}>Activiteiten voor dit kind</Link>{' '}
                  <Link to={paths.savedActivities(child.id)}>Opgeslagen activiteiten</Link>{' '}
                  <button
                    type="button"
                    disabled={remove.submitting}
                    onClick={() => {
                      if (confirm('Dit kind en de opgeslagen activiteiten verwijderen?')) {
                        void remove.submit(child.id);
                      }
                    }}
                  >
                    Verwijderen
                  </button>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncContent>
    </section>
  );
}

function describe(child: Child): string {
  const born = child.birthMonth
    ? `${MONTH_LABELS[child.birthMonth - 1].toLowerCase()} ${child.birthYear}`
    : String(child.birthYear);
  const sports = child.favouriteSports.map((sport) => sport.name).join(', ') || 'geen voorkeur';
  return `${childLabel(child)}, geboren ${born}. Sporten: ${sports}.`;
}
