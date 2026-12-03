import { Link, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { savedActivitiesApi } from '../api';

/** The activities saved for one child, newest first. */
export function SavedActivitiesPage() {
  const childId = Number(useParams().childId);
  const saved = useAsync(() => savedActivitiesApi.list(childId), String(childId));
  const remove = useSubmit(async (activityId: number) => {
    await savedActivitiesApi.remove(childId, activityId);
    saved.reload();
  });

  return (
    <section>
      <h1>Opgeslagen activiteiten</h1>
      <p>
        <Link to={paths.profile}>Terug naar mijn profiel</Link>
      </p>
      <ErrorMessage error={remove.error} />
      <AsyncContent state={saved}>
        {(list) =>
          list.length === 0 ? (
            <p>Nog niets opgeslagen.</p>
          ) : (
            <ul>
              {list.map(({ activity, savedAt }) => (
                <li key={activity.id}>
                  <Link to={paths.activity(activity.id)}>{activity.name}</Link> (
                  {activity.club.name}), opgeslagen op{' '}
                  {new Date(savedAt).toLocaleDateString('nl-NL')}{' '}
                  <button
                    type="button"
                    disabled={remove.submitting}
                    onClick={() => void remove.submit(activity.id)}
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
