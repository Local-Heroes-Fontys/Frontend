import { paths } from '../../app/paths';
import { childrenApi } from '../children/api';

/**
 * BPMN process 1, after logging in from "Explore activities": "Show all activities, filtered by the
 * child's age and favourite sports". When a parent lands on the plain list and has a child, the
 * list opens filtered for the first child; the filter can be changed or cleared there. Any other
 * target is left as it is.
 */
export async function parentLandingPage(target: string): Promise<string> {
  if (target !== paths.activities) return target;
  try {
    const [firstChild] = await childrenApi.list();
    return firstChild ? paths.activitiesForChild(firstChild.id) : target;
  } catch {
    // Not being able to choose a filter is no reason to stop the login.
    return target;
  }
}
