import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatCount, formatDate } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { statisticsApi } from '../api';
import { AttentionLink } from '../components/AttentionLink';
import { BarList } from '../components/BarList';
import { MetricExplanation } from '../components/MetricExplanation';
import { StatisticsBox, StatisticsGrid, StatisticsLayout } from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { generatedLabel, METRICS } from '../statisticsText';

/**
 * "Wat staat er vandaag op Local Heroes?" (S1-S3): live activities and clubs, per sport, and what
 * waits for a review. Today only: earlier totals are not stored, and today's database can't
 * rebuild them.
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

            <StatisticsGrid>
              <StatisticsBox
                title="Live activiteiten per sport"
                explanation={<MetricExplanation metric={METRICS.liveActivities} period="vandaag" />}
              >
                <BarList
                  label="Live activiteiten per sport"
                  bars={data.liveActivitiesBySport.map(({ sport, activities }) => ({
                    key: sport.id,
                    label: sport.name,
                    value: activities,
                  }))}
                  empty="Er staan nog geen activiteiten live."
                />
              </StatisticsBox>
              <StatisticsBox
                title="Wacht het langst op beoordeling"
                explanation={<MetricExplanation metric={METRICS.reviewQueue} period="vandaag" />}
              >
                {data.reviewQueue.length === 0 ? (
                  <p className="text-base">Er wacht niets op een beoordeling.</p>
                ) : (
                  data.reviewQueue.map((row) => (
                    <AttentionLink
                      key={row.activity.id}
                      to={paths.adminActivity(row.activity.id)}
                      text={row.activity.name}
                      detail={`${row.club.name}, ingediend ${formatDate(row.submittedAt)}`}
                    />
                  ))
                )}
              </StatisticsBox>
            </StatisticsGrid>
          </>
        )}
      </AsyncContent>
    </StatisticsLayout>
  );
}
