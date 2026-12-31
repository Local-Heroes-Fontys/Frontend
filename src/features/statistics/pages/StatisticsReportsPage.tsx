import type { ReactNode } from 'react';
import { useState } from 'react';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { SelectField } from '../../../shared/ui/FormFields';
import { Panel } from '../../../shared/ui/Panel';
import { Badge } from '../../../shared/ui/StatusBadge';
import { statisticsApi } from '../api';
import { StatisticsLayout } from '../components/StatisticsLayout';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

/**
 * The ready-made reports. Each opens as a page to check first, with "Download CSV" and "Printen
 * of opslaan als pdf". The reports for outside the team leave out numbers from 1 to 4.
 */
export function StatisticsReportsPage() {
  const [month] = useStatisticsMonth();

  return (
    <StatisticsLayout
      title="Rapporten"
      question="Kant-en-klare rapporten om te delen of te bewaren."
    >
      <ul className="grid gap-6 md:grid-cols-2">
        <ReportCard
          title="Maandoverzicht"
          audience="Voor het team"
          description="Bezoeken, nieuwe accounts, contactklikken, zoekopdrachten en klikken naar een fonds in één maand."
          to={withMonth(paths.adminMonthlyReport, month)}
        />
        <ReportCard
          title="Clubrapport"
          audience="Om naar één club te sturen"
          description="Hoe vaak de club werd getoond, geopend en benaderd. Geen gegevens over gezinnen."
        >
          <ClubReportChoice month={month} />
        </ReportCard>
        <ReportCard
          title="Vraagrapport"
          audience="Voor gesprekken met clubs en de gemeente"
          description="Waar gezinnen naar zoeken, en welke sporten en leeftijden niets vonden."
          to={withMonth(paths.adminDemandReport, month)}
        />
        <ReportCard
          title="Impactrapport"
          audience="Voor fondsen en subsidieaanvragen"
          description="De impactindicatoren L1 tot en met L9: wat al gemeten wordt en wat nog niet."
          to={withMonth(paths.adminImpactReport, month)}
        />
      </ul>
      <Panel tone="outline">
        <p>Komt later: zelf een rapport samenstellen en een deellink voor clubs.</p>
      </Panel>
    </StatisticsLayout>
  );
}

interface ReportCardProps {
  title: string;
  audience: string;
  description: string;
  /** The report's page; left out when the card chooses it itself (children). */
  to?: string;
  children?: ReactNode;
}

function ReportCard({ title, audience, description, to, children }: ReportCardProps) {
  return (
    <li>
      <header>
        <hgroup>
          <h2 className="text-card-title">{title}</h2>
        </hgroup>
        <Badge>{audience}</Badge>
      </header>
      <p>{description}</p>
      {children}
      {to && (
        <footer>
          <ArrowLink to={to} variant="brand">
            Bekijken
          </ArrowLink>
        </footer>
      )}
    </li>
  );
}

/** The club report is about one club: choose it first. */
function ClubReportChoice({ month }: { month: string | undefined }) {
  const clubs = useAsync(() => statisticsApi.clubs({ month }), month);
  const [chosen, setChosen] = useState<string>();

  return (
    <AsyncContent state={clubs}>
      {({ data }) => {
        if (data.length === 0) return <p>Er zijn nog geen clubs.</p>;
        const options = data
          .map((row) => ({ value: String(row.club.id), label: row.club.name }))
          .sort((a, b) => a.label.localeCompare(b.label, 'nl'));
        const clubId = chosen ?? options[0]?.value ?? '';
        return (
          <>
            <SelectField
              label="Club"
              value={clubId}
              options={options}
              onChange={(e) => setChosen(e.target.value)}
            />
            <footer>
              <ArrowLink to={withMonth(paths.adminClubReport(clubId), month)} variant="brand">
                Bekijken
              </ArrowLink>
            </footer>
          </>
        );
      }}
    </AsyncContent>
  );
}
