import { useLocation, useParams } from 'react-router';

import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { useAccountOfRole } from '../../auth/useAuth';
import { cameFromResults, useRecordOnShow } from '../../statistics/useRecordStatistic';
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
  const { state } = useLocation();
  // For the admin statistics: the details were opened, from the results list or another way.
  useRecordOnShow(
    activity.data && !activity.loading
      ? { type: 'DETAIL_VIEW', activityId: id, fromResults: cameFromResults(state) }
      : null,
    `detail-${id}`,
  );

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
