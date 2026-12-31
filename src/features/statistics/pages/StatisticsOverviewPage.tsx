import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatCount } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { statisticsApi } from '../api';
import { AttentionLink } from '../components/AttentionLink';
import { StatisticsLayout, StatisticsNotes } from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { WeeklyChart } from '../components/WeeklyChart';
import { comparisonText, METRICS, monthLabel, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/** "Hoe wordt Local Heroes gebruikt?": the headline numbers of one month, and what needs action. */
export function StatisticsOverviewPage() {
  const [month] = useStatisticsMonth();
  const overview = useAsync(() => statisticsApi.overview({ month }), month);

  return (
    <StatisticsLayout title="Statistieken" question="Hoe wordt Local Heroes gebruikt deze maand?">
      <AsyncContent state={overview}>
        {(data) => {
          const period = periodLabel(data);
          return (
            <>
              <StatisticsNotes meta={data} />
              <StatTiles>
                <StatTile
                  label="Bezoeken"
                  value={data.visits.value}
                  comparison={comparisonText(data.visits, data)}
                  metric={METRICS.visits}
                  period={period}
                />
                <StatTile
                  label="Nieuwe ouderaccounts"
                  value={data.newParentAccounts.value}
                  comparison={comparisonText(data.newParentAccounts, data)}
                  detail={`${formatCount(data.parentAccounts.total)} accounts in totaal, ${formatCount(data.parentAccounts.blockedNow)} geblokkeerd`}
                  metric={METRICS.newParentAccounts}
                  period={period}
                />
                <StatTile
                  label="Klikken op contactgegevens"
                  value={data.contactClicks.value}
                  comparison={comparisonText(data.contactClicks, data)}
                  detail="naar clubs, telefoon en e-mail samen"
                  metric={METRICS.contactClicks}
                  period={period}
                />
                <StatTile
                  label="Interesse getoond"
                  value={data.interests.value}
                  comparison={comparisonText(data.interests, data)}
                  metric={METRICS.interests}
                  period={period}
                />
                <StatTile
                  label="Klikken naar een fonds"
                  value={data.fundLinkClicks.value}
                  comparison={comparisonText(data.fundLinkClicks, data)}
                  metric={METRICS.fundLinkClicks}
                  period={period}
                />
                <StatTile
                  label="Live activiteiten"
                  value={data.offerToday.liveActivities}
                  detail={`vandaag, bij ${formatCount(data.offerToday.clubsWithLiveActivity)} clubs`}
                  metric={METRICS.liveActivities}
                  period="vandaag"
                />
              </StatTiles>

              <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <WeeklyChart
                  title="Bezoeken per week"
                  weeks={data.weeklyVisits}
                  unit="bezoeken"
                  metric={METRICS.visits}
                />
                <div className="my-6 flex flex-col gap-3 brand-shape border-2 border-surface p-6">
                  <h2>Vraagt aandacht</h2>
                  <AttentionLink
                    to={withMonth(paths.adminStatisticsDemand, month)}
                    value={data.attention.searchesWithoutResults}
                    text={`zoekopdrachten vonden niets in ${monthLabel(data.period.month).toLowerCase()}`}
                  />
                  <AttentionLink
                    to={paths.adminActivities}
                    value={data.attention.activitiesWaitingForReview}
                    text="activiteiten wachten op beoordeling"
                  />
                  <AttentionLink
                    to={withMonth(paths.adminMonthlyReport, month)}
                    text={`Maandrapport ${monthLabel(data.period.month).toLowerCase()}${data.period.complete ? '' : ' (tot nu)'}`}
                  />
                </div>
              </div>
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
