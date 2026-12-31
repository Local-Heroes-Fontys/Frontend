import { formatCount } from '../../../shared/lib/format';
import type { SearchesWithoutResultsRow } from '../api';
import { ageGroupLabel } from '../statisticsText';

/** The top of what found nothing: where an activity is missing. Also in the demand report. */
export function SearchesWithoutResultsTable({ rows }: { rows: SearchesWithoutResultsRow[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Sport</th>
          <th scope="col">Leeftijd</th>
          <th scope="col">Zoekopdrachten</th>
          <th scope="col" className="md:text-right">
            Nu op Local Heroes
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={`${row.sport?.id ?? 'any'}-${row.ageGroup?.minAge ?? 'any'}`}>
            <th scope="row">{row.sport?.name ?? 'Elke sport'}</th>
            <td data-label="Leeftijd">
              {row.ageGroup ? ageGroupLabel(row.ageGroup) : 'Elke leeftijd'}
            </td>
            <td data-label="Zoekopdrachten">{formatCount(row.searches)}</td>
            <td data-label="Nu op Local Heroes">
              {formatCount(row.liveActivitiesToday)}{' '}
              {row.liveActivitiesToday === 1 ? 'activiteit' : 'activiteiten'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
