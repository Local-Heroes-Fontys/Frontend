import { useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { INTEREST_STATUS_LABELS } from '../../../shared/lib/labels';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Panel } from '../../../shared/ui/Panel';
import { Badge } from '../../../shared/ui/StatusBadge';
import { statisticsApi } from '../api';
import { BarList } from '../components/BarList';
import { ListingFunnel } from '../components/ListingFunnel';
import { MetricExplanation } from '../components/MetricExplanation';
import {
  StatisticsBox,
  StatisticsGrid,
  StatisticsLayout,
  StatisticsNotes,
} from '../components/StatisticsLayout';
import { WeeklyChart } from '../components/WeeklyChart';
import { countText, METRICS, periodLabel } from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * One club: the three steps from being shown to "Toon interesse", the pages opened per week, what
 * the club did with the interests, and the same per activity. Ends with the report for the club.
 */
export function StatisticsClubPage() {
  const id = Number(useParams().id);
  const [month] = useStatisticsMonth();
  const club = useAsync(() => statisticsApi.club(id, { month }), `${id}-${month}`);

  return (
    <StatisticsLayout
      // The name comes with the numbers; until then the page is about "a club".
      title={club.data?.club.name ?? 'Club'}
      question="Hoe vinden ouders deze club, en tonen ze interesse?"
      back={{ to: withMonth(paths.adminStatisticsClubs, month), label: 'Terug naar de clubs' }}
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
              <h2>Van getoond tot interesse</h2>
              <ListingFunnel totals={data} meta={data} />

              <StatisticsGrid wide>
                <WeeklyChart
                  title="Pagina's geopend per week"
                  weeks={data.weeklyDetailViews}
                  unit="keer geopend"
                  metric={METRICS.detailViews}
                />
                <StatisticsBox
                  title="Wat de club met de interesse deed"
                  explanation={
                    <MetricExplanation metric={METRICS.interestsByStatus} period={period} />
                  }
                >
                  <BarList
                    label="Interesse per status"
                    bars={data.interestsByStatus.map(({ status, interests }) => ({
                      key: status,
                      label: INTEREST_STATUS_LABELS[status],
                      value: interests,
                    }))}
                  />
                </StatisticsBox>
              </StatisticsGrid>

              <Panel tone="outline">
                <h2 className="text-xl">Proeflessen</h2>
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
                        <td data-label="Interesse">{countText(row.interests)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <Panel
                action={
                  <ArrowLink to={withMonth(paths.adminClubReport(id), month)} variant="brand">
                    Clubrapport
                  </ArrowLink>
                }
              >
                <p>
                  Het rapport voor de club zelf: dezelfde cijfers, zonder kleine aantallen en zonder
                  gegevens over gezinnen.
                </p>
              </Panel>
            </>
          );
        }}
      </AsyncContent>
    </StatisticsLayout>
  );
}
