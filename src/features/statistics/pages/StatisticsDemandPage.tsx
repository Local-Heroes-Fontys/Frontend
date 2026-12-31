import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { ArrowTextLink } from '../../../shared/ui/ArrowTextLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { MetricExplanation } from '../components/MetricExplanation';
import { SearchesWithoutResultsTable } from '../components/SearchesWithoutResultsTable';
import { StatisticsLayout, StatisticsNotes } from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { ageGroupLabel, comparisonText, METRICS, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/** "Waar zoeken gezinnen naar?": searches per sport and age, and what found nothing. */
export function StatisticsDemandPage() {
  const [month] = useStatisticsMonth();
  const demand = useAsync(() => statisticsApi.demand({ month }), month);

  return (
    <StatisticsLayout
      title="Vraag van gezinnen"
      question="Waar zoeken gezinnen naar, en wat vinden ze niet?"
      action={
        <ArrowTextLink to={withMonth(paths.adminDemandReport, month)}>Vraagrapport</ArrowTextLink>
      }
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

              <div className="grid grid-cols-[minmax(0,1fr)] gap-x-6 lg:grid-cols-2">
                <div className="my-6 flex flex-col gap-4 brand-shape bg-surface p-6">
                  <h2>Gezochte sporten</h2>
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
                  <MetricExplanation metric={METRICS.sportsSearched} period={period} />
                </div>
                <div className="my-6 flex flex-col gap-4 brand-shape bg-surface p-6">
                  <h2>Gezochte leeftijden</h2>
                  <BarList
                    label="Zoekopdrachten per leeftijdsgroep"
                    bars={data.ageGroups.map(({ ageGroup, searches }) => ({
                      key: ageGroup.minAge,
                      label: ageGroupLabel(ageGroup),
                      value: searches,
                    }))}
                    empty="Niet gemeten."
                  />
                  <MetricExplanation metric={METRICS.agesSearched} period={period} />
                </div>
              </div>

              <h2>Zoekopdrachten zonder resultaat</h2>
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
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
