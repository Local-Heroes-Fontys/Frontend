import { Badge } from '../../../shared/ui/StatusBadge';
import { IMPACT_INDICATORS, IMPACT_STATUS_LABELS } from '../statisticsText';

/**
 * The impact indicators L1-L9 with how far the app measures each one today. A table, so it reads
 * the same on the funding page and in the impact report (and on paper).
 */
export function ImpactIndicatorList() {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col" className="md:w-2/5">
            Indicator
          </th>
          <th scope="col">Toelichting</th>
          {/* Last: the brand look keeps a table's last cell on one line (for row actions). */}
          <th scope="col" className="md:text-right">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {IMPACT_INDICATORS.map((indicator) => (
          <tr key={indicator.id}>
            <th scope="row">
              {indicator.id} {indicator.title}
              <span className="block text-sm font-normal">Metingen: {indicator.metrics}</span>
            </th>
            <td data-label="Toelichting">{indicator.note}</td>
            <td data-label="Status">
              <Badge tone={indicator.status === 'MEASURED' ? 'solid' : 'light'}>
                {IMPACT_STATUS_LABELS[indicator.status]}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
