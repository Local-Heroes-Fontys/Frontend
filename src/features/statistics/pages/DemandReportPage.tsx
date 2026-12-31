import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import type { DemandReport } from '../api';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { ReportFigure, ReportFigures, ReportFrame, ReportPart } from '../components/ReportFrame';
import { SearchesWithoutResultsTable } from '../components/SearchesWithoutResultsTable';
import { csvFileName, downloadCsv, reportCountCell } from '../csv';
import { ageGroupLabel, generatedLabel, monthLabel, periodTitle } from '../statisticsText';
import { useStatisticsMonth } from '../useStatisticsMonth';

/**
 * What families search for, for talks with clubs and the municipality. The Backend leaves out
 * numbers from 1 to 4 in the parts, and rows of fewer than 5 searches in the top list.
 */
export function DemandReportPage() {
  const [month] = useStatisticsMonth();
  const report = useAsync(() => statisticsApi.demandReport({ month }), month);
  const data = report.data;

  return (
    <ReportFrame
      title="Vraagrapport"
      audience="Voor gesprekken met clubs en de gemeente."
      audienceType="external"
      onCsv={data ? () => downloadDemandReport(data) : undefined}
    >
      <AsyncContent state={report}>
        {(report) => (
          <>
            <div className="flex flex-col gap-1">
              <h2>Waar gezinnen op Local Heroes naar zoeken</h2>
              <p className="text-base">{periodTitle(report)}</p>
            </div>
            <ReportFigures>
              <ReportFigure
                value={report.searches}
                label="zoekopdrachten met een sport of leeftijd"
              />
              <ReportFigure
                value={report.searchesWithoutResults}
                label="vonden geen enkele activiteit"
              />
              <ReportFigure
                value={report.searchesWithFewResults}
                label="vonden maar 1 of 2 activiteiten"
              />
            </ReportFigures>
            <ReportPart title="Gezochte sporten">
              <BarList
                label="Zoekopdrachten per sport"
                bars={report.sports.map(({ sport, searches }) => ({
                  key: sport.id,
                  label: sport.name,
                  value: searches.value,
                  hidden: searches.hidden,
                }))}
                empty={report.searches === null ? 'Niet gemeten.' : 'Niet op sport gezocht.'}
              />
            </ReportPart>
            <ReportPart title="Gezochte leeftijden">
              <BarList
                label="Zoekopdrachten per leeftijdsgroep"
                bars={report.ageGroups.map(({ ageGroup, searches }) => ({
                  key: ageGroup.minAge,
                  label: ageGroupLabel(ageGroup),
                  value: searches.value,
                  hidden: searches.hidden,
                }))}
                empty="Niet gemeten."
              />
            </ReportPart>
            <ReportPart title="Wat gezinnen niet vonden">
              {report.topSearchesWithoutResults.length === 0 ? (
                <p className="text-base">
                  Geen sport en leeftijd waarop 5 keer of vaker zonder resultaat is gezocht.
                </p>
              ) : (
                <SearchesWithoutResultsTable rows={report.topSearchesWithoutResults} />
              )}
            </ReportPart>
            <p className="text-sm">
              Zoekopdrachten zijn geen gezinnen: één ouder kan vaak zoeken. Leeftijden zijn de
              gezochte leeftijden, niet die van alle bezoekers.
            </p>
          </>
        )}
      </AsyncContent>
    </ReportFrame>
  );
}

function downloadDemandReport(report: DemandReport) {
  downloadCsv(csvFileName('vraagrapport', report.period.month), [
    ['Vraagrapport'],
    ['Periode', monthLabel(report.period.month), report.period.complete ? '' : 'tot nu'],
    [generatedLabel(report.generatedAt)],
    ['Aantallen van 1 tot 4 zijn weggelaten ("minder dan 5").'],
    [],
    ['Meting', 'Aantal'],
    ['Zoekopdrachten (D1-D5)', report.searches],
    ['Zonder resultaat (D5)', report.searchesWithoutResults],
    ['Met 1 of 2 resultaten (D5)', report.searchesWithFewResults],
    [],
    ['Sport', 'Zoekopdrachten'],
    ...report.sports.map(({ sport, searches }) => [sport.name, reportCountCell(searches)]),
    [],
    ['Leeftijd', 'Zoekopdrachten'],
    ...report.ageGroups.map(({ ageGroup, searches }) => [
      ageGroupLabel(ageGroup),
      reportCountCell(searches),
    ]),
    [],
    ['Sport', 'Leeftijd', 'Zoekopdrachten zonder resultaat', 'Activiteiten nu op Local Heroes'],
    ...report.topSearchesWithoutResults.map((row) => [
      row.sport?.name ?? 'Elke sport',
      row.ageGroup ? ageGroupLabel(row.ageGroup) : 'Elke leeftijd',
      row.searches,
      row.liveActivitiesToday,
    ]),
  ]);
}
