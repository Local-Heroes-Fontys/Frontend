import { Link, useNavigate, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Panel } from '../../../shared/ui/Panel';
import { activitiesApi } from '../../activities/api';
import type { Sport } from '../../sports/api';
import { useSports } from '../../sports/api';
import { ActivityForm } from '../components/ActivityForm';

/** `/club/activiteiten/nieuw` creates an activity; `/club/activiteiten/:id` edits one. */
export function ClubActivityEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const sports = useSports();
  // Saving and leaving both end on the club's list, where the review status shows.
  const done = () => navigate(paths.clubActivities);

  return (
    <section>
      <p>
        <Link to={paths.clubActivities}>Terug naar mijn activiteiten</Link>
      </p>
      <h1>{id ? 'Activiteit wijzigen' : 'Nieuwe activiteit'}</h1>
      <AsyncContent state={sports}>
        {(sportList) =>
          id ? (
            <EditActivity id={Number(id)} onDone={done} sports={sportList} />
          ) : (
            <ActivityForm
              sports={sportList}
              onSubmit={async (input) => {
                await activitiesApi.create(input);
                done();
              }}
              onCancel={done}
            />
          )
        }
      </AsyncContent>
    </section>
  );
}

function EditActivity({ id, sports, onDone }: { id: number; sports: Sport[]; onDone: () => void }) {
  // The club's own list has every status (the public GET /activities/:id only has approved ones).
  const activity = useAsync(() => findOwnActivity(id), String(id));
  return (
    <AsyncContent state={activity}>
      {(loaded) =>
        loaded ? (
          <>
            {loaded.reviewNote && (
              <Panel tone="outline">
                <p>
                  <strong>Opmerking van de beheerder:</strong> {loaded.reviewNote}
                </p>
              </Panel>
            )}
            <ActivityForm
              sports={sports}
              initial={loaded}
              onSubmit={async (input) => {
                await activitiesApi.update(id, input);
                onDone();
              }}
              onCancel={onDone}
            />
          </>
        ) : (
          <p>Activiteit niet gevonden.</p>
        )
      }
    </AsyncContent>
  );
}

/**
 * The Backend has no "get one own activity" endpoint, so the own list is searched. Fine for a
 * club's handful of activities; add GET /api/me/club/activities/:id to the Backend if it grows.
 */
async function findOwnActivity(id: number) {
  const pageSize = 50;
  for (let page = 1; ; page++) {
    const { data, pagination } = await activitiesApi.listOwn({ page, pageSize });
    const found = data.find((activity) => activity.id === id);
    if (found || page >= pagination.totalPages) return found ?? null;
  }
}
