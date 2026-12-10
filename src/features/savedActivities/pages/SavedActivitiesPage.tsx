import { Link, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { formatDate } from '../../../shared/lib/format';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Panel } from '../../../shared/ui/Panel';
import { ActivityCard } from '../../activities/components/ActivityCard';
import { ActivityCardList } from '../../activities/components/ActivityCardList';
import { childLabel, childrenApi } from '../../children/api';
import { savedActivitiesApi } from '../api';

/** The activities saved for one child, newest first, as the same cards as the activity list. */
export function SavedActivitiesPage() {
  const childId = Number(useParams().childId);
  // The whole list, not only this child: an unnamed child's label needs its place in the list.
  const children = useAsync(childrenApi.list, 'children');
  const child = children.data?.find((each) => each.id === childId);
  const saved = useAsync(() => savedActivitiesApi.list(childId), String(childId));
  const remove = useSubmit(async (activityId: number) => {
    await savedActivitiesApi.remove(childId, activityId);
    saved.reload();
  });

  return (
    <section>
      <h1>Opgeslagen activiteiten</h1>
      {/* Not AsyncContent: when the children fail to load or this child isn't among them, the list
          below shows the error once. */}
      {child && children.data && <p>Voor {childLabel(child, children.data)}.</p>}
      <ErrorMessage error={remove.error} />
      <AsyncContent state={saved}>
        {(list) =>
          list.length === 0 ? (
            <Panel
              action={
                <ArrowLink to={paths.activitiesForChild(childId)}>Bekijk activiteiten</ArrowLink>
              }
            >
              <p>Je hebt voor dit kind nog niets opgeslagen.</p>
            </Panel>
          ) : (
            <ActivityCardList>
              {list.map(({ activity, savedAt }) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  title={<Link to={paths.activity(activity.id)}>{activity.name}</Link>}
                >
                  <p>
                    <small>Opgeslagen op {formatDate(savedAt)}</small>
                  </p>
                  <footer>
                    <button
                      type="button"
                      disabled={remove.submitting}
                      onClick={() => void remove.submit(activity.id)}
                    >
                      Verwijderen
                    </button>
                  </footer>
                </ActivityCard>
              ))}
            </ActivityCardList>
          )
        }
      </AsyncContent>
      <Actions>
        <Link to={paths.profile}>Terug naar mijn profiel</Link>
      </Actions>
    </section>
  );
}
