import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Badge } from '../../../shared/ui/StatusBadge';
import { statisticsApi } from '../api';
import { ListingFunnel } from '../components/ListingFunnel';
import { MetricExplanation } from '../components/MetricExplanation';
import { StatisticsLayout, StatisticsNotes } from '../components/StatisticsLayout';
import { countText, METRICS, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * "Hoe vinden ouders een club?": the three steps from being shown to "Toon interesse" for all
 * clubs together, then every club (most shown first), each with its own page.
 */
export function StatisticsClubsPage() {
  const [month] = useStatisticsMonth();
  const clubs = useAsync(() => statisticsApi.clubs({ month }), month);

  return (
    <StatisticsLayout title="Clubs" question="Hoe vinden ouders een club, en tonen ze interesse?">
      <AsyncContent state={clubs}>
        {(data) => (
          <>
            <StatisticsNotes meta={data} />
            <h2>Van getoond tot interesse, alle clubs</h2>
            <ListingFunnel totals={data.totals} meta={data} />

            <h2>Per club</h2>
            {data.data.length === 0 ? (
              <p>Er zijn nog geen clubs.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th scope="col">Club</th>
                    <th scope="col">Getoond</th>
                    <th scope="col">Geopend</th>
                    <th scope="col" className="md:text-right">
                      Interesse
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((row) => (
                    <tr key={row.club.id}>
                      <th scope="row">
                        <Link to={withMonth(paths.adminStatisticsClub(row.club.id), month)}>
                          {row.club.name}
                        </Link>
                        {row.club.blocked && (
                          <>
                            {' '}
                            <Badge tone="attention">Geblokkeerd</Badge>
                          </>
                        )}
                      </th>
                      <td data-label="Getoond">{countText(row.impressions)}</td>
                      <td data-label="Geopend">{countText(row.detailViews)}</td>
                      <td data-label="Interesse">{countText(row.interests)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <MetricExplanation
              metric={[METRICS.impressions, METRICS.detailViews, METRICS.interests]}
              period={periodLabel(data)}
            />
          </>
        )}
      </AsyncContent>
    </StatisticsLayout>
  );
}
