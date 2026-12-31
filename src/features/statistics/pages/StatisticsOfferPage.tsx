import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatCount, formatDate } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { MetricExplanation } from '../components/MetricExplanation';
import { StatisticsLayout } from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { generatedLabel, METRICS } from '../statisticsText';

/**
 * "Wat staat er vandaag op Local Heroes?" (S1-S3): clubs, live activities and the review queue.
 * Today only: earlier totals are not stored, and today's database can't rebuild them.
 */
export function StatisticsOfferPage() {
  const offer = useAsync(() => statisticsApi.offer());

  return (
    <StatisticsLayout
      title="Aanbod"
      question="Wat kunnen ouders vandaag vinden, en wat wacht op ons?"
      hasMonth={false}
    >
      <AsyncContent state={offer}>
        {(data) => (
          <>
            <p className="mb-8 text-sm">
              <strong>Vandaag</strong>, niet per maand: eerdere aantallen zijn niet bewaard.{' '}
              {generatedLabel(data.generatedAt)}.
            </p>
            <StatTiles>
              <StatTile
                label="Live activiteiten"
                value={data.activities.live}
                metric={METRICS.liveActivities}
                period="vandaag"
              />
              <StatTile
                label="Clubs met een live activiteit"
                value={data.clubs.withLiveActivity}
                detail={`van ${formatCount(data.clubs.total)} clubs, ${formatCount(data.clubs.blocked)} geblokkeerd`}
                metric={METRICS.clubs}
                period="vandaag"
              />
              <StatTile
                label="Wachten op beoordeling"
                value={data.activities.waitingForReview}
                detail={`en ${formatCount(data.activities.needsChanges)} terug bij de club voor aanpassingen`}
                metric={METRICS.waitingForReview}
                period="vandaag"
              />
            </StatTiles>

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 lg:grid-cols-2">
              <div className="my-6 flex flex-col gap-4 brand-shape bg-surface p-6">
                <h2>Live activiteiten per sport</h2>
                <BarList
                  label="Live activiteiten per sport"
                  bars={data.liveActivitiesBySport.map(({ sport, activities }) => ({
                    key: sport.id,
                    label: sport.name,
                    value: activities,
                  }))}
                  empty="Er staan nog geen activiteiten live."
                />
                <MetricExplanation metric={METRICS.liveActivities} period="vandaag" />
              </div>
              <div className="my-6 flex flex-col gap-4">
                <h2>Wacht het langst op beoordeling</h2>
                {data.reviewQueue.length === 0 ? (
                  <p>Er wacht niets op een beoordeling.</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Activiteit</th>
                        <th scope="col">Club</th>
                        <th scope="col" className="md:text-right">
                          Ingediend
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.reviewQueue.map((row) => (
                        <tr key={row.activity.id}>
                          <th scope="row">
                            <Link to={paths.adminActivity(row.activity.id)}>
                              {row.activity.name}
                            </Link>
                          </th>
                          <td data-label="Club">{row.club.name}</td>
                          <td data-label="Ingediend">{formatDate(row.submittedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <MetricExplanation metric={METRICS.reviewQueue} period="vandaag" />
              </div>
            </div>
          </>
        )}
      </AsyncContent>
    </StatisticsLayout>
  );
}
