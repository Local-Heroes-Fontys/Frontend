import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import {
  APPROVAL_STATUS_LABELS,
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../../shared/lib/labels';
import type { Activity } from '../types';

interface Props {
  activity: Activity;
  /** For the club and administrators: the approval status and the review note. */
  showReview?: boolean;
}

/**
 * BPMN process 1: "Show details: general info first, then cost breakdown and Jeugdfonds info".
 * Shared by the parent's detail page, the club's own view and the administrator's review.
 */
export function ActivityDetails({ activity, showReview = false }: Props) {
  const { club } = activity;
  return (
    <article>
      <h1>{activity.name}</h1>
      {showReview && (
        <p>
          Status: {APPROVAL_STATUS_LABELS[activity.approvalStatus]}
          {activity.reviewNote && <> Opmerking van de beheerder: {activity.reviewNote}</>}
        </p>
      )}

      <h2>Algemeen</h2>
      <p>{activity.description}</p>
      <p>
        Sport: {activity.sport.name}. Leeftijd: {activity.minAge}-{activity.maxAge} jaar.{' '}
        {LOCATION_TYPE_LABELS[activity.locationType]}: {activity.location}
      </p>
      <ul>
        {activity.schedules.map((slot) => (
          <li key={slot.id}>
            {WEEKDAY_LABELS[slot.dayOfWeek]} {slot.startTime}-{slot.endTime}
          </li>
        ))}
      </ul>
      <p>
        Club: {club.name}, {club.address}
        {club.contactName && `, ${club.contactName}`}
        {club.contactPhone && `, ${club.contactPhone}`}
        {club.contactEmail && `, ${club.contactEmail}`}
      </p>

      <h2>Kosten</h2>
      {activity.costItems.length === 0 ? (
        <p>Gratis</p>
      ) : (
        // Each item with its own frequency; never one total (Backend docs/activities.md).
        <ul>
          {activity.costItems.map((item) => (
            <li key={item.id}>
              {item.type}: € {item.amount} ({COST_FREQUENCY_LABELS[item.frequency]})
            </li>
          ))}
        </ul>
      )}

      <h2>Financiële hulp</h2>
      <p>
        Zijn de kosten een probleem? <Link to={paths.jeugdfonds}>Bekijk Jeugdfonds en andere hulp</Link>
      </p>
    </article>
  );
}
