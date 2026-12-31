import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import type { Count, DemandStatistics, FundingStatistics, OverviewStatistics } from '../api';
import { statisticsApi } from '../api';
import { ReportFigure, ReportFigures, ReportFrame, ReportPart } from '../components/ReportFrame';
import { SearchesWithoutResultsTable } from '../components/SearchesWithoutResultsTable';
import { WeeklyChart } from '../components/WeeklyChart';
import type { CsvCell } from '../csv';
import { csvFileName, downloadCsv } from '../csv';
import {
  collectionNote,
  comparisonText,
  generatedLabel,
  monthLabel,
  periodTitle,
} from '../statisticsText';
import { useStatisticsMonth } from '../useStatisticsMonth';

interface MonthlyReport {
  overview: OverviewStatistics;
  demand: DemandStatistics;
  funding: FundingStatistics;
}

/**
 * One month for the team: the overview, demand and funding pages in one sheet to print or save.
 * Internal, so the numbers are complete (no "minder dan 5"); not to share outside the team.
 */
export function MonthlyReportPage() {
  const [month] = useStatisticsMonth();
  const report = useAsync(async (): Promise<MonthlyReport> => {
    const [overview, demand, funding] = await Promise.all([
      statisticsApi.overview({ month }),
      statisticsApi.demand({ month }),
      statisticsApi.funding({ month }),
    ]);
    return { overview, demand, funding };
  }, month);
  const data = report.data;

  return (
    <ReportFrame
      title="Maandoverzicht"
      audience="Voor het team: niet om buiten Local Heroes te delen."
      audienceType="internal"
      onCsv={data ? () => downloadMonthlyReport(data) : undefined}
    >
      <AsyncContent state={report}>
        {({ overview, demand, funding }) => {
          const note = collectionNote(overview);
          const change = (count: Count) => comparisonText(count, overview);
          return (
            <>
              <div className="flex flex-col gap-1">
                <h2>Local Heroes in {periodTitle(overview).toLowerCase()}</h2>
                <p className="text-base">{generatedLabel(overview.generatedAt)}</p>
                {note && <p className="text-sm">{note}</p>}
              </div>
              <ReportPart title="Bereik">
                <ReportFigures>
                  <ReportFigure
                    value={overview.visits.value}
                    label="bezoeken"
                    note={change(overview.visits)}
                  />
                  <ReportFigure
                    value={overview.newParentAccounts.value}
                    label="nieuwe ouderaccounts"
                    note={change(overview.newParentAccounts)}
                  />
                  <ReportFigure
                    value={overview.parentAccounts.total}
                    label="ouderaccounts aan het eind van de maand"
                  />
                </ReportFigures>
              </ReportPart>
              <WeeklyChart
                title="Bezoeken per week"
                weeks={overview.weeklyVisits}
                unit="bezoeken"
              />
              <ReportPart title="Naar een club">
                <ReportFigures>
                  <ReportFigure
                    value={overview.interests.value}
                    label='keer "Toon interesse" bij een club'
                    note={change(overview.interests)}
                  />
                  <ReportFigure
                    value={overview.offerToday.liveActivities}
                    label="live activiteiten vandaag"
                  />
                  <ReportFigure
                    value={overview.offerToday.clubsWithLiveActivity}
                    label="clubs met een live activiteit vandaag"
                  />
                </ReportFigures>
              </ReportPart>
              <ReportPart title="Vraag van gezinnen">
                <ReportFigures>
                  <ReportFigure
                    value={demand.searches.value}
                    label="zoekopdrachten"
                    note={change(demand.searches)}
                  />
                  <ReportFigure
                    value={demand.searchesWithoutResults.value}
                    label="zonder resultaat"
                    note={change(demand.searchesWithoutResults)}
                  />
                  <ReportFigure
                    value={demand.searchesWithFewResults.value}
                    label="met maar 1 of 2 resultaten"
                  />
                </ReportFigures>
                {demand.topSearchesWithoutResults.length > 0 && (
                  <SearchesWithoutResultsTable rows={demand.topSearchesWithoutResults} />
                )}
              </ReportPart>
              <ReportPart title="Financiële hulp">
                <ReportFigures>
                  <ReportFigure
                    value={funding.infoViews.value}
                    label="keer de pagina over financiële hulp geopend"
                    note={change(funding.infoViews)}
                  />
                  <ReportFigure
                    value={funding.fundLinkClicks.value}
                    label="klikken naar een fonds, geen aanvragen"
                    note={change(funding.fundLinkClicks)}
                  />
                  <ReportFigure
                    value={funding.questionnaireCompletions.value}
                    label="keer de Jeugdfonds-check ingevuld"
                  />
                </ReportFigures>
              </ReportPart>
            </>
          );
        }}
      </AsyncContent>
    </ReportFrame>
  );
}

function downloadMonthlyReport({ overview, demand, funding }: MonthlyReport) {
  // No previous number: no fair comparison (not measured all of that period), which is not 0.
  const row = (label: string, count: Count): CsvCell[] => [
    label,
    count.value,
    count.previous ?? 'geen vergelijking',
  ];
  downloadCsv(csvFileName('maandoverzicht', overview.period.month), [
    ['Maandoverzicht (intern)'],
    ['Periode', monthLabel(overview.period.month), overview.period.complete ? '' : 'tot nu'],
    [generatedLabel(overview.generatedAt)],
    [],
    ['Meting', 'Deze periode', 'Periode ervoor'],
    row('Bezoeken', overview.visits),
    row('Nieuwe ouderaccounts', overview.newParentAccounts),
    ['Ouderaccounts aan het eind van de periode', overview.parentAccounts.total, ''],
    row('Interesse getoond', overview.interests),
    ['Live activiteiten vandaag', overview.offerToday.liveActivities, ''],
    ['Clubs met een live activiteit vandaag', overview.offerToday.clubsWithLiveActivity, ''],
    row('Zoekopdrachten', demand.searches),
    row('Zoekopdrachten zonder resultaat', demand.searchesWithoutResults),
    row('Zoekopdrachten met 1 of 2 resultaten', demand.searchesWithFewResults),
    row('Pagina financiële hulp geopend', funding.infoViews),
    row('Klikken naar een fonds', funding.fundLinkClicks),
    row('Jeugdfonds-check ingevuld', funding.questionnaireCompletions),
    [],
    ['Week van', 'Bezoeken', 'Hele week'],
    ...overview.weeklyVisits.map((week) => [
      week.weekStart,
      week.value,
      week.partial ? 'nee' : 'ja',
    ]),
  ]);
}
