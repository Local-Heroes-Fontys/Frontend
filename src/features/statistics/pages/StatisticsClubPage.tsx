import { useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { CONTACT_CHANNEL_LABELS, INTEREST_STATUS_LABELS } from '../../../shared/lib/labels';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Panel } from '../../../shared/ui/Panel';
import { Badge } from '../../../shared/ui/StatusBadge';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { ListingTiles } from '../components/ListingTiles';
import { MetricExplanation } from '../components/MetricExplanation';
import { StatisticsLayout, StatisticsNotes } from '../components/StatisticsLayout';
import { WeeklyChart } from '../components/WeeklyChart';
import { countText, METRICS, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/** One club: how its activities were found and contacted, per channel and per activity. */
export function StatisticsClubPage() {
  const id = Number(useParams().id);
  const [month] = useStatisticsMonth();
  const club = useAsync(() => statisticsApi.club(id, { month }), `${id}-${month}`);

  return (
    <StatisticsLayout
      // The name comes with the numbers; until then the page is about "a club".
      title={club.data?.club.name ?? 'Club'}
      question="Hoe vaak werd deze club gevonden, bekeken en benaderd?"
      back={{ to: withMonth(paths.adminStatisticsClubs, month), label: 'Terug naar alle clubs' }}
      action={
        <ArrowLink to={withMonth(paths.adminClubReport(id), month)} variant="brand">
          Clubrapport
        </ArrowLink>
      }
    >
      <AsyncContent state={club}>
        {(data) => {
          const period = periodLabel(data);
          return (
            <>
              <StatisticsNotes meta={data} />
              {data.club.blocked && (
                <p>
                  <Badge tone="attention">Geblokkeerd</Badge> Ouders zien de activiteiten van deze
                  club nu niet.
                </p>
              )}
              <ListingTiles totals={data} meta={data} />

              <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <WeeklyChart
                  title="Activiteitpagina's geopend per week"
                  weeks={data.weeklyDetailViews}
                  unit="keer geopend"
                  metric={METRICS.detailViews}
                />
                <div className="flex flex-col">
                  <div className="my-6 flex flex-col gap-4 brand-shape bg-surface p-6">
                    <h2>Contactklikken per kanaal</h2>
                    <BarList
                      label="Contactklikken per kanaal"
                      bars={data.contactClicksByChannel.map(({ channel, clicks }) => ({
                        key: channel,
                        label: CONTACT_CHANNEL_LABELS[channel],
                        value: clicks,
                      }))}
                    />
                    <MetricExplanation metric={METRICS.contactClicks} period={period} />
                  </div>
                  <div className="my-6 flex flex-col gap-4 brand-shape bg-surface p-6">
                    <h2>Interesse per status</h2>
                    <BarList
                      label="Interesse per status"
                      bars={data.interestsByStatus.map(({ status, interests }) => ({
                        key: status,
                        label: INTEREST_STATUS_LABELS[status],
                        value: interests,
                      }))}
                      empty="Geen interesse in deze periode."
                    />
                    <MetricExplanation metric={METRICS.interestsByStatus} period={period} />
                  </div>
                </div>
              </div>

              <Panel tone="outline">
                <h2>Proeflessen</h2>
                <p>
                  <Badge>Nog niet gemeten</Badge> Dit is geen 0: proeflessen boeken kan nog niet in
                  de app, dus we kunnen ze niet tellen (C3).
                </p>
              </Panel>

              <h2>Per activiteit</h2>
              {data.activities.length === 0 ? (
                <p>Deze club heeft nog geen activiteiten.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Activiteit</th>
                      <th scope="col">Getoond</th>
                      <th scope="col">Geopend</th>
                      <th scope="col">Contactklikken</th>
                      <th scope="col" className="md:text-right">
                        Interesse
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.activities.map((row) => (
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
                        <td data-label="Getoond">{countText(row.impressions)}</td>
                        <td data-label="Geopend">{countText(row.detailViews)}</td>
                        <td data-label="Contactklikken">{countText(row.contactClicks)}</td>
                        <td data-label="Interesse">{countText(row.interests)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
