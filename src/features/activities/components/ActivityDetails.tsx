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
import { useRecordStatistic } from '../../statistics/useRecordStatistic';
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
  // The phone number and email are links, so a parent can call or write at once. A click is
  // counted for the admin statistics (C2); for the club and administrators nothing is sent.
  const record = useRecordStatistic();
  const contactClick = (channel: 'PHONE' | 'EMAIL') => () =>
    record({ type: 'CONTACT_CLICK', activityId: activity.id, channel });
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
          <dl>
            {club.contactName && (
              <>
                <dt>Contact</dt>
                <dd>{club.contactName}</dd>
              </>
            )}
            {club.contactPhone && (
              <>
                <dt>Telefoon</dt>
                <dd>
                  <a href={phoneLink(club.contactPhone)} onClick={contactClick('PHONE')}>
                    {club.contactPhone}
                  </a>
                </dd>
              </>
            )}
            {club.contactEmail && (
              <>
                <dt>E-mail</dt>
                <dd>
                  <a href={`mailto:${club.contactEmail}`} onClick={contactClick('EMAIL')}>
                    {club.contactEmail}
                  </a>
                </dd>
              </>
            )}
          </dl>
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
      </Card>

      {/* Flow screen M15: "How can the Jeugdfonds help?", right below the costs. One link to
          financial help, not one in each card. */}
      <Card title="Financiële hulp">
        <p>
          Zijn de kosten een probleem? Het Jeugdfonds Sport &amp; Cultuur kan helpen. Het geld gaat
          rechtstreeks naar de club.
        </p>
        <p>
          <Link to={paths.jeugdfonds}>Bekijk financiële hulp</Link>
        </p>
      </Card>
    </article>
  );
}

/** "040 123 4567" as a link that calls: only the digits and a leading "+". */
function phoneLink(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
