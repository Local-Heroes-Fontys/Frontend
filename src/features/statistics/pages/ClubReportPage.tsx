import { useNavigate, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { CONTACT_CHANNEL_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { SelectField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import type { ClubReport } from '../api';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { ReportFigure, ReportFigures, ReportFrame, ReportPart } from '../components/ReportFrame';
import { WeeklyChart } from '../components/WeeklyChart';
import { csvFileName, downloadCsv, reportCountCell } from '../csv';
import { generatedLabel, monthLabel, periodTitle } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * The report to send to one club: how often its activities were shown, opened and contacted. No
 * data about families, and numbers from 1 to 4 are left out by the Backend.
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
              <ReportFigure value={report.contactClicks} label="klikken om contact op te nemen" />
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
            <ReportPart title="Hoe gezinnen contact zochten">
              <BarList
                label="Contactklikken per kanaal"
                bars={report.contactClicksByChannel.map(({ channel, clicks }) => ({
                  key: channel,
                  label: CONTACT_CHANNEL_LABELS[channel],
                  value: clicks.value,
                  hidden: clicks.hidden,
                }))}
              />
              <p className="text-base">
                Daarnaast toonden ouders{' '}
                <strong>
                  {report.interests.hidden
                    ? 'minder dan 5 keer'
                    : `${report.interests.value ?? 0} keer`}
                </strong>{' '}
                interesse met "Toon interesse". Die ouders staan bij Interesse van ouders in het
                clubdashboard.
              </p>
            </ReportPart>
            <Panel>
              <h3>Wat deze cijfers betekenen</h3>
              <p>
                We tellen keren en klikken, geen mensen: één gezin kan een pagina vaker openen. Een
                klik op een telefoonnummer of e-mailadres betekent dat iemand contact probeerde op
                te nemen, niet dat het kind lid werd.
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
    ['Klikken om contact op te nemen (C2)', reportCountCell(report.contactClicks)],
    ...report.contactClicksByChannel.map(({ channel, clicks }) => [
      `  waarvan ${CONTACT_CHANNEL_LABELS[channel].toLowerCase()}`,
      reportCountCell(clicks),
    ]),
    ['Interesse getoond (C2)', reportCountCell(report.interests)],
    [],
    ['Week van', 'Pagina geopend', 'Hele week'],
    ...report.weeklyDetailViews.map((week) => [
      week.weekStart,
      reportCountCell(week.value),
      week.partial ? 'nee' : 'ja',
    ]),
  ]);
}
