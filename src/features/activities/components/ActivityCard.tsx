import type { ReactNode } from 'react';

import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../../shared/lib/labels';
import { Badge } from '../../../shared/ui/StatusBadge';
import type { Activity } from '../types';

interface Props {
  activity: Activity;
  /** The name as a link or button: what clicking it does depends on who is looking. */
  title: ReactNode;
}

/** One activity in a list: enough to compare at a glance, the rest is on the detail page. */
export function ActivityCard({ activity, title }: Props) {
  return (
    <li className="flex-col items-stretch">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="m-0 text-lg">{title}</h3>
        <Badge>{activity.sport.name}</Badge>
      </div>
      <dl className="m-0 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-gray-500">Leeftijd</dt>
        <dd>
          {activity.minAge}-{activity.maxAge} jaar
        </dd>
        <dt className="text-gray-500">Club</dt>
        <dd>{activity.club.name}</dd>
        <dt className="text-gray-500">Waar</dt>
        <dd>
          {LOCATION_TYPE_LABELS[activity.locationType]}, {activity.location}
        </dd>
        <dt className="text-gray-500">Wanneer</dt>
        <dd>
          {activity.schedules
            .map((slot) => `${WEEKDAY_LABELS[slot.dayOfWeek]} ${slot.startTime}-${slot.endTime}`)
            .join(', ')}
        </dd>
        <dt className="text-gray-500">Kosten</dt>
        <dd>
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
