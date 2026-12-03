import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { childLabel, childrenApi } from '../api';

/** The parent's children: add, edit, delete, and each child's saved activities. */
export function ChildrenPage() {
  const children = useAsync(childrenApi.list, 'children');
  const remove = useSubmit(async (id: number) => {
    await childrenApi.remove(id);
    children.reload();
  });

  return (
    <section>
      <h1>Mijn kinderen</h1>
      <p>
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
                  {childLabel(child)}, geboren {child.birthMonth ?? '?'}-{child.birthYear}. Sporten:{' '}
                  {child.favouriteSports.map((sport) => sport.name).join(', ') || 'geen voorkeur'}{' '}
                  <Link to={paths.editChild(child.id)}>Wijzigen</Link>{' '}
                  <Link to={paths.savedActivities(child.id)}>Opgeslagen activiteiten</Link>{' '}
                  <Link to={`${paths.activities}?childId=${child.id}`}>Activiteiten voor dit kind</Link>{' '}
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
