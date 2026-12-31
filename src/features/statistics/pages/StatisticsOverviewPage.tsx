import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatCount } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { statisticsApi } from '../api';
import { AttentionLink } from '../components/AttentionLink';
import {
  StatisticsBox,
  StatisticsGrid,
  StatisticsLayout,
  StatisticsNotes,
} from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { WeeklyChart } from '../components/WeeklyChart';
import { comparisonText, METRICS, monthLabel, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * "Hoe wordt Local Heroes gebruikt?": the headline numbers of one month in the order of a family's
 * way (visit, account, interest in a club, financial help), the visits per week, and what needs
 * action.
 */
export function StatisticsOverviewPage() {
  const [month] = useStatisticsMonth();
  const overview = useAsync(() => statisticsApi.overview({ month }), month);

  return (
    <StatisticsLayout title="Overzicht" question="Hoe wordt Local Heroes deze maand gebruikt?">
      <AsyncContent state={overview}>
        {(data) => {
          const period = periodLabel(data);
          const monthName = monthLabel(data.period.month).toLowerCase();
          return (
            <>
              <StatisticsNotes meta={data} />
              <StatTiles columns={4}>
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
                  detail={`${formatCount(data.parentAccounts.total)} accounts in totaal`}
                  metric={METRICS.newParentAccounts}
                  period={period}
                />
                <StatTile
                  label="Interesse getoond"
                  value={data.interests.value}
                  comparison={comparisonText(data.interests, data)}
                  detail="bij clubs, met Toon interesse"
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
              </StatTiles>

              <StatisticsGrid wide>
                <WeeklyChart
                  title="Bezoeken per week"
                  weeks={data.weeklyVisits}
                  unit="bezoeken"
                  metric={METRICS.visits}
                />
                <StatisticsBox title="Vraagt aandacht">
                  <AttentionLink
                    to={withMonth(paths.adminStatisticsDemand, month)}
                    value={data.attention.searchesWithoutResults}
                    text="zoekopdrachten vonden niets"
                    detail={`in ${monthName}`}
                  />
                  <AttentionLink
                    to={paths.adminActivities}
                    value={data.attention.activitiesWaitingForReview}
                    text="activiteiten wachten op beoordeling"
                    detail="vandaag"
                  />
                  <AttentionLink
                    to={withMonth(paths.adminMonthlyReport, month)}
                    text={`Maandoverzicht ${monthName}${data.period.complete ? '' : ' (tot nu)'}`}
                    detail="om te printen of te bewaren"
                  />
                </StatisticsBox>
              </StatisticsGrid>
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
