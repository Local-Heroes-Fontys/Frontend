import type { ReactNode } from 'react';

import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../../shared/lib/labels';
import type { Activity } from '../types';

interface Props {
  activity: Activity;
  /** The name as a link or button: what clicking it does depends on who is looking. */
  title: ReactNode;
}

/**
 * One activity in a list (flow screen M06): enough to compare at a glance, the rest is on the
 * detail page. The order follows what parents asked about most: who it is for, where and when,
 * and what it costs.
 */
export function ActivityCard({ activity, title }: Props) {
  return (
    <li className="flex-col items-stretch gap-4">
      <div>
        <p className="m-0! text-label font-semibold tracking-wide text-accent-hover uppercase">
          {activity.sport.name} · {activity.minAge}-{activity.maxAge} jaar
        </p>
        <h3 className="mt-1! mb-0! text-card-title leading-tight">{title}</h3>
        <p className="m-0! text-base">{activity.club.name}</p>
      </div>
      <dl className="m-0 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 text-base">
        <dt className="font-semibold text-brand">Waar</dt>
        <dd className="m-0">
          {LOCATION_TYPE_LABELS[activity.locationType]}, {activity.location}
        </dd>
        <dt className="font-semibold text-brand">Wanneer</dt>
        <dd className="m-0">
          {activity.schedules
            .map((slot) => `${WEEKDAY_LABELS[slot.dayOfWeek]} ${slot.startTime}-${slot.endTime}`)
            .join(', ')}
        </dd>
        <dt className="font-semibold text-brand">Kosten</dt>
        <dd className="m-0 font-semibold text-brand-dark">
          {activity.costItems.length === 0
            ? 'Gratis'
            : // One line per item, never a total (Backend docs/activities.md).
              activity.costItems
                .map(
                  (item) =>
                    `€ ${item.amount} ${COST_FREQUENCY_LABELS[item.frequency].toLowerCase()}`,
                )
                .join(' + ')}
        </dd>
      </dl>
    </li>
  );
}
