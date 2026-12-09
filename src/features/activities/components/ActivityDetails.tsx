import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { formatEuro } from '../../../shared/lib/format';
import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../../shared/lib/labels';
import { Card } from '../../../shared/ui/Card';
import { ApprovalBadge, Badge } from '../../../shared/ui/StatusBadge';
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
      <p className="flex flex-wrap gap-2">
        <Badge>{activity.sport.name}</Badge>
        <Badge>
          {activity.minAge}-{activity.maxAge} jaar
        </Badge>
        <Badge>{LOCATION_TYPE_LABELS[activity.locationType]}</Badge>
        {showReview && <ApprovalBadge status={activity.approvalStatus} />}
      </p>
      {showReview && activity.reviewNote && (
        <Card title="Opmerking van de beheerder">
          <p>{activity.reviewNote}</p>
        </Card>
      )}

      <Card title="Algemeen">
        <p>{activity.description}</p>
        <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 sm:grid-cols-[8rem_1fr]">
          <dt>Waar</dt>
          <dd>
            {LOCATION_TYPE_LABELS[activity.locationType]}, {activity.location}
          </dd>
          <dt>Wanneer</dt>
          <dd>
            <ul>
              {activity.schedules.map((slot) => (
                <li key={slot.id}>
                  {WEEKDAY_LABELS[slot.dayOfWeek]}{' '}
                  <span className="whitespace-nowrap">
                    {slot.startTime}-{slot.endTime}
                  </span>
                </li>
              ))}
            </ul>
          </dd>
        </dl>
      </Card>

      <Card title="Club">
        <p>
          <strong>{club.name}</strong>
          <br />
          {club.address}
        </p>
        {(club.contactName || club.contactPhone || club.contactEmail) && (
          <p>
            Contact:{' '}
            {[club.contactName, club.contactPhone, club.contactEmail].filter(Boolean).join(', ')}
          </p>
        )}
      </Card>

      <Card title="Kosten">
        {activity.costItems.length === 0 ? (
          <p>Gratis</p>
        ) : (
          // Each item with its own frequency; never one total (Backend docs/activities.md).
          <ul>
            {activity.costItems.map((item) => (
              <li key={item.id}>
                {item.type}: {formatEuro(item.amount)} (
                {COST_FREQUENCY_LABELS[item.frequency].toLowerCase()})
              </li>
            ))}
          </ul>
        )}
        {/* Flow screen M15: "How can the Jeugdfonds help?" right next to the costs. */}
        <p>
          <Link to={paths.jeugdfonds}>Hoe kan het Jeugdfonds helpen?</Link>
        </p>
      </Card>

      <Card title="Financiële hulp">
        <p>
          Zijn de kosten een probleem? Het Jeugdfonds Sport &amp; Cultuur kan helpen. Het geld gaat
          rechtstreeks naar de club.
        </p>
        <p>
          <Link to={paths.jeugdfonds}>Bekijk het Jeugdfonds en andere hulp</Link>
        </p>
      </Card>
    </article>
  );
}
