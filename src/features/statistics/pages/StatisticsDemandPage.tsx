import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Panel } from '../../../shared/ui/Panel';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { MetricExplanation } from '../components/MetricExplanation';
import { SearchesWithoutResultsTable } from '../components/SearchesWithoutResultsTable';
import {
  StatisticsBox,
  StatisticsGrid,
  StatisticsLayout,
  StatisticsNotes,
} from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { ageGroupLabel, comparisonText, METRICS, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * "Waar zoeken gezinnen naar?": how often they searched and how often that found nothing, then
 * per sport and age, then where an activity is missing.
 */
export function StatisticsDemandPage() {
  const [month] = useStatisticsMonth();
  const demand = useAsync(() => statisticsApi.demand({ month }), month);

  return (
    <StatisticsLayout
      title="Vraag van gezinnen"
      question="Waar zoeken gezinnen naar, en wat vinden ze niet?"
    >
      <AsyncContent state={demand}>
        {(data) => {
          const period = periodLabel(data);
          return (
            <>
              <StatisticsNotes meta={data} />
              <StatTiles>
                <StatTile
                  label="Zoekopdrachten"
                  value={data.searches.value}
                  comparison={comparisonText(data.searches, data)}
                  metric={METRICS.searches}
                  period={period}
                />
                <StatTile
                  label="Zonder resultaat"
                  value={data.searchesWithoutResults.value}
                  comparison={comparisonText(data.searchesWithoutResults, data)}
                  metric={METRICS.searchesWithoutResults}
                  period={period}
                />
                <StatTile
                  label="Met maar 1 of 2 resultaten"
                  value={data.searchesWithFewResults.value}
                  comparison={comparisonText(data.searchesWithFewResults, data)}
                  metric={METRICS.searchesWithFewResults}
                  period={period}
                />
              </StatTiles>

              <StatisticsGrid>
                <StatisticsBox
                  title="Gezochte sporten"
                  explanation={
                    <MetricExplanation metric={METRICS.sportsSearched} period={period} />
                  }
                >
                  <BarList
                    label="Zoekopdrachten per sport"
                    bars={data.sports.map(({ sport, searches }) => ({
                      key: sport.id,
                      label: sport.name,
                      value: searches,
                    }))}
                    empty={
                      data.searches.value === null ? 'Niet gemeten.' : 'Niet op sport gezocht.'
                    }
                  />
                </StatisticsBox>
                <StatisticsBox
                  title="Gezochte leeftijden"
                  explanation={<MetricExplanation metric={METRICS.agesSearched} period={period} />}
                >
                  <BarList
                    label="Zoekopdrachten per leeftijdsgroep"
                    bars={data.ageGroups.map(({ ageGroup, searches }) => ({
                      key: ageGroup.minAge,
                      label: ageGroupLabel(ageGroup),
                      value: searches,
                    }))}
                    empty="Niet gemeten."
                  />
                </StatisticsBox>
              </StatisticsGrid>

              <h2>Wat gezinnen niet vonden</h2>
              <p>
                De sporten en leeftijden waarop het vaakst zonder resultaat is gezocht, met wat er
                vandaag wel voor is.
              </p>
              {data.topSearchesWithoutResults.length === 0 ? (
                <p>
                  {data.searchesWithoutResults.value === null
                    ? 'Niet gemeten in deze periode.'
                    : 'Geen zoekopdrachten zonder resultaat met een sport of leeftijd.'}
                </p>
              ) : (
                <SearchesWithoutResultsTable rows={data.topSearchesWithoutResults} />
              )}
              <MetricExplanation metric={METRICS.topSearchesWithoutResults} period={period} />

              <Panel
                action={
                  <ArrowLink to={withMonth(paths.adminDemandReport, month)} variant="brand">
                    Vraagrapport
                  </ArrowLink>
                }
              >
                <p>
                  Voor gesprekken met clubs en de gemeente: dezelfde cijfers als rapport, zonder
                  kleine aantallen.
                </p>
              </Panel>
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
