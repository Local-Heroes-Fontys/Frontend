import type { ReactNode } from 'react';

import { formatEuro } from '../../../shared/lib/format';
import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../../shared/lib/labels';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import type { Activity } from '../types';

interface Props {
  activity: Activity;
  /** The name as a link or button: what clicking it does depends on who is looking. */
  title: ReactNode;
  /** A status label in the top-right corner of the card, next to the title (e.g. InterestBadge). */
  badge?: ReactNode;
  /**
   * Shown under the details, e.g. when it was saved. Small secondary actions go in a `<footer>`
   * here: brand.css gives it the same look on every card.
   */
  children?: ReactNode;
}

/**
 * One activity in a list (flow screen M06): enough to compare at a glance, the rest is on the
 * detail page. The order follows what parents asked about most: who it is for, where and when,
 * and what it costs.
 */
export function ActivityCard({ activity, title, badge, children }: Props) {
  return (
    <li>
      <header>
        <hgroup>
          <Eyebrow>
            {activity.sport.name} · {activity.minAge}-{activity.maxAge} jaar
          </Eyebrow>
          <h3>{title}</h3>
          <p>{activity.club.name}</p>
        </hgroup>
        {badge}
      </header>
      <dl>
        <dt>Waar</dt>
        <dd>
          {LOCATION_TYPE_LABELS[activity.locationType]}, {activity.location}
        </dd>
        <dt>Wanneer</dt>
        <dd>
          {activity.schedules
            .map((slot) => `${WEEKDAY_LABELS[slot.dayOfWeek]} ${slot.startTime}-${slot.endTime}`)
            .join(', ')}
        </dd>
        <dt>Kosten</dt>
        <dd>
          <strong>
            {activity.costItems.length === 0
              ? 'Gratis'
              : // One line per item, never a total (Backend docs/activities.md).
                activity.costItems
                  .map(
                    (item) =>
                      `${formatEuro(item.amount)} ${COST_FREQUENCY_LABELS[item.frequency].toLowerCase()}`,
                  )
                  .join(' + ')}
          </strong>
        </dd>
      </dl>
      {children}
    </li>
  );
}
