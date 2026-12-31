import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { formatPercent } from '../../../shared/lib/format';
import { ArrowTextLink } from '../../../shared/ui/ArrowTextLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Panel } from '../../../shared/ui/Panel';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { ImpactIndicatorList } from '../components/ImpactIndicatorList';
import { MetricExplanation } from '../components/MetricExplanation';
import { StatisticsLayout, StatisticsNotes } from '../components/StatisticsLayout';
import { StatTile, StatTiles } from '../components/StatTiles';
import { WeeklyChart } from '../components/WeeklyChart';
import { comparisonText, METRICS, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/** "Vinden gezinnen de informatie over financiële hulp?" (F1, F3, F4) and the impact indicators. */
export function StatisticsFundingPage() {
  const [month] = useStatisticsMonth();
  const funding = useAsync(() => statisticsApi.funding({ month }), month);

  return (
    <StatisticsLayout
      title="Financiële hulp"
      question="Vinden gezinnen de informatie over financiële hulp?"
    >
      <AsyncContent state={funding}>
        {(data) => {
          const period = periodLabel(data);
          const views = data.infoViews.value;
          const clicks = data.fundLinkClicks.value;
          return (
            <>
              <StatisticsNotes meta={data} />
              <StatTiles>
                <StatTile
                  label="Pagina over financiële hulp geopend"
                  value={views}
                  comparison={comparisonText(data.infoViews, data)}
                  metric={METRICS.infoViews}
                  period={period}
                />
                <StatTile
                  label="Klikken naar een fonds"
                  value={clicks}
                  comparison={comparisonText(data.fundLinkClicks, data)}
                  // Clicks also come from the Jeugdfonds-check, so this is a ratio of
                  // two counts, not the share of the page's visitors who clicked.
                  detail={
                    views && clicks !== null
                      ? `${formatPercent(clicks / views)} van het aantal keer dat de pagina werd geopend`
                      : undefined
                  }
                  metric={METRICS.fundLinkClicks}
                  period={period}
                />
                <StatTile
                  label="Jeugdfonds-check ingevuld"
                  value={data.questionnaireCompletions.value}
                  comparison={comparisonText(data.questionnaireCompletions, data)}
                  metric={METRICS.questionnaireCompletions}
                  period={period}
                />
              </StatTiles>

              <Panel>
                <p>
                  Een klik laat interesse zien. Het is geen aanvraag, en het zegt niets over wie
                  steun krijgt.
                </p>
              </Panel>

              <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <WeeklyChart
                  title="Klikken naar een fonds per week"
                  weeks={data.weeklyFundLinkClicks}
                  unit="klikken"
                  metric={METRICS.fundLinkClicks}
                />
                <div className="my-6 flex flex-col gap-4 brand-shape bg-surface p-6">
                  <h2>Klikken per fonds</h2>
                  <BarList
                    label="Klikken per fonds"
                    bars={data.funds.map(({ fund, clicks: fundClicks }) => ({
                      key: fund.id,
                      label: fund.name,
                      value: fundClicks,
                    }))}
                    empty="Er zijn nog geen fondsen."
                  />
                  <MetricExplanation metric={METRICS.fundsClicks} period={period} />
                </div>
              </div>

              <h2>Impactindicatoren</h2>
              <p>
                Wat de app over de indicatoren L1 tot en met L9 kan laten zien. Een indicator die
                niet gemeten wordt, is geen 0.
              </p>
              <ImpactIndicatorList />
              <ArrowTextLink to={withMonth(paths.adminImpactReport, month)}>
                Impactrapport
              </ArrowTextLink>
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
