import { useParams } from 'react-router';

import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { useAccountOfRole } from '../../auth/useAuth';
import { activitiesApi } from '../api';
import { ActivityDetails } from '../components/ActivityDetails';
import { ParentActivityActions } from '../components/ParentActivityActions';

/**
 * BPMN process 1, "Open an activity" -> "Show details" -> "Suitable and affordable?" -> "Show
 * interest". The route is guarded: a visitor gets "Please sign up first" (the Backend answers 401).
 */
export function ActivityDetailPage() {
  const id = Number(useParams().id);
  const parent = useAccountOfRole('parent');
  const activity = useAsync(() => activitiesApi.get(id), String(id));

  return (
    <AsyncContent state={activity}>
      {(loaded) => (
        <>
          <ActivityDetails activity={loaded} />
          {parent && <ParentActivityActions activityId={loaded.id} />}
        </>
      )}
    </AsyncContent>
  );
}
