import { useNavigate, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { SelectField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import { Badge } from '../../../shared/ui/StatusBadge';
import type { ClubReport } from '../api';
import { statisticsApi } from '../api';
import { ReportFigure, ReportFigures, ReportFrame, ReportPart } from '../components/ReportFrame';
import { WeeklyChart } from '../components/WeeklyChart';
import { csvFileName, downloadCsv, reportCountCell } from '../csv';
import { generatedLabel, monthLabel, periodTitle, reportCountText } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * The report to send to one club: how often its activities were shown and opened, and how often
 * parents showed interest. No data about families, and numbers from 1 to 4 are left out by the
 * Backend (also an activity's number that the total would give away).
 */
export function ClubReportPage() {
  const id = Number(useParams().id);
  const [month] = useStatisticsMonth();
  const report = useAsync(() => statisticsApi.clubReport(id, { month }), `${id}-${month}`);
  const data = report.data;

  return (
    <ReportFrame
      title="Clubrapport"
      audience="Voorbeeld: dit krijgt de club."
      audienceType="external"
      controls={<ClubSelect clubId={id} month={month} />}
      onCsv={data ? () => downloadClubReport(data) : undefined}
    >
      <AsyncContent state={report}>
        {(report) => (
          <>
            <div className="flex flex-col gap-1">
              <h2>{report.club.name} op Local Heroes</h2>
              <p className="text-base">{periodTitle(report)}</p>
            </div>
            <ReportFigures>
              <ReportFigure value={report.impressions} label="keer getoond in zoekresultaten" />
              <ReportFigure
                value={report.detailViews}
                label="keer dat de pagina van een activiteit werd geopend"
              />
              <ReportFigure
                value={report.interests}
                label='keer dat een ouder "Toon interesse" koos'
              />
            </ReportFigures>
            <WeeklyChart
              title="Pagina van een activiteit geopend, per week"
              weeks={report.weeklyDetailViews.map((week) => ({
                weekStart: week.weekStart,
                value: week.value.value,
                hidden: week.value.hidden,
                partial: week.partial,
              }))}
              unit="keer geopend"
            />
            {report.activities.length > 0 && (
              <ReportPart title="Per activiteit">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Activiteit</th>
                      <th scope="col">Getoond</th>
                      <th scope="col">Geopend</th>
                      <th scope="col" className="md:text-right">
                        Interesse
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.activities.map((row) => (
                      <tr key={row.activity.id}>
                        <th scope="row">
                          {row.activity.name}
                          {!row.activity.live && (
                            <>
                              {' '}
                              <Badge>Niet live</Badge>
                            </>
                          )}
                        </th>
                        <td data-label="Getoond">{reportCountText(row.impressions)}</td>
                        <td data-label="Geopend">{reportCountText(row.detailViews)}</td>
                        <td data-label="Interesse">{reportCountText(row.interests)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ReportPart>
            )}
            <Panel>
              <h3>Wat deze cijfers betekenen</h3>
              <p>
                We tellen keren, geen mensen: één gezin kan een pagina vaker openen. Interesse is
                wanneer een ouder op "Toon interesse" drukt; u vindt die ouders onder Interesse van
                ouders in uw clubdashboard. Of een kind lid werd, weten we niet.
              </p>
            </Panel>
          </>
        )}
      </AsyncContent>
    </ReportFrame>
  );
}

/** Another club: the same report for that club, in the same month. */
function ClubSelect({ clubId, month }: { clubId: number; month: string | undefined }) {
  const navigate = useNavigate();
  const clubs = useAsync(() => statisticsApi.clubs({ month }), month);
  const options = (clubs.data?.data ?? [])
    .map((row) => ({ value: String(row.club.id), label: row.club.name }))
    .sort((a, b) => a.label.localeCompare(b.label, 'nl'));
  if (options.length === 0) return null;
  return (
    <div className="w-64">
      <SelectField
        label="Club"
        value={String(clubId)}
        options={options}
        onChange={(e) =>
          navigate(withMonth(paths.adminClubReport(e.target.value), month), { replace: true })
        }
      />
    </div>
  );
}

function downloadClubReport(report: ClubReport) {
  downloadCsv(csvFileName('clubrapport', report.club.name, report.period.month), [
    ['Clubrapport', report.club.name],
    ['Periode', monthLabel(report.period.month), report.period.complete ? '' : 'tot nu'],
    [generatedLabel(report.generatedAt)],
    ['Aantallen van 1 tot 4 zijn weggelaten ("minder dan 5").'],
    [],
    ['Meting', 'Aantal'],
    ['Keer getoond in zoekresultaten (K1)', reportCountCell(report.impressions)],
    ['Pagina van een activiteit geopend (K2)', reportCountCell(report.detailViews)],
    ['Interesse getoond (C2)', reportCountCell(report.interests)],
    [],
    ['Activiteit', 'Getoond', 'Geopend', 'Interesse'],
    ...report.activities.map((row) => [
      row.activity.name,
      reportCountCell(row.impressions),
      reportCountCell(row.detailViews),
      reportCountCell(row.interests),
    ]),
    [],
    ['Week van', 'Pagina geopend', 'Hele week'],
    ...report.weeklyDetailViews.map((week) => [
      week.weekStart,
      reportCountCell(week.value),
      week.partial ? 'nee' : 'ja',
    ]),
  ]);
}
