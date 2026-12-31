import type { ReactNode } from 'react';
import { NavLink } from 'react-router';

import { paths } from '../../../app/paths';
import { IS_DEVELOPMENT } from '../../../shared/config/env';
import { formatDate } from '../../../shared/lib/format';
import { ArrowTextLink } from '../../../shared/ui/ArrowTextLink';
import { SelectField } from '../../../shared/ui/FormFields';
import { Badge } from '../../../shared/ui/StatusBadge';
import type { StatisticsMeta } from '../api';
import {
  collectionNote,
  generatedLabel,
  monthLabel,
  periodLabel,
  recentMonths,
} from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

const SECTIONS = [
  { to: paths.adminStatistics, label: 'Overzicht' },
  { to: paths.adminStatisticsDemand, label: 'Vraag van gezinnen' },
  { to: paths.adminStatisticsClubs, label: 'Clubs' },
  { to: paths.adminStatisticsFunding, label: 'Financiële hulp' },
  { to: paths.adminStatisticsOffer, label: 'Aanbod' },
  { to: paths.adminStatisticsReports, label: 'Rapporten' },
];

interface Props {
  title: string;
  /** The question the page answers, under the title ("Hoe wordt Local Heroes gebruikt?"). */
  question: string;
  /** False on a page about today (Aanbod): then there is no month to choose. */
  hasMonth?: boolean;
  /** A link back above the title, e.g. to all clubs. */
  back?: { to: string; label: string };
  /** A link or button next to the month, e.g. to the club report. */
  action?: ReactNode;
  children: ReactNode;
}

/**
 * The frame of every statistics page: the title with its question, the month to show (in the URL,
 * so the other pages keep it) and the links between the six parts. The pages only add their
 * numbers. Not on the reports themselves (ReportFrame), which have to print cleanly.
 */
export function StatisticsLayout({
  title,
  question,
  hasMonth = true,
  back,
  action,
  children,
}: Props) {
  return (
    <section>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {back && <ArrowTextLink to={back.to}>{back.label}</ArrowTextLink>}
          <h1>{title}</h1>
          <p>{question}</p>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          {IS_DEVELOPMENT && <SimulatedBadge />}
          {hasMonth && <MonthSelect />}
          {action}
        </div>
      </div>
      <StatisticsNav />
      {children}
    </section>
  );
}

/** The month to show: the current one and the 11 before it. */
export function MonthSelect() {
  const [month, setMonth] = useStatisticsMonth();
  const months = recentMonths();
  return (
    <div className="w-56">
      <SelectField
        label="Maand"
        value={month ?? months[0]}
        options={months.map((value) => ({ value, label: monthLabel(value) }))}
        onChange={(e) => setMonth(e.target.value)}
      />
    </div>
  );
}

/**
 * A local or test database may hold demo numbers (`npm run statistics:demo` in the Backend), and
 * the business plan asks to mark simulated data as such. Only in development: production has none.
 */
export function SimulatedBadge() {
  return (
    <span title="In de testomgeving kunnen de cijfers gesimuleerd zijn.">
      <Badge tone="attention">Testomgeving: mogelijk gesimuleerd</Badge>
    </span>
  );
}

/** The six parts of the statistics, as tabs. The chosen month goes along. */
function StatisticsNav() {
  const [month] = useStatisticsMonth();
  return (
    <nav aria-label="Onderdelen van de statistieken" className="my-8 flex flex-wrap gap-2">
      {SECTIONS.map((section) => (
        <NavLink
          key={section.to}
          to={withMonth(section.to, month)}
          // Only the overview needs `end`: a club's page still belongs to "Clubs".
          end={section.to === paths.adminStatistics}
          className={({ isActive }) =>
            `inline-flex min-h-11 items-center rounded-full px-4 font-semibold no-underline focus-ring ${
              isActive ? 'bg-brand text-white' : 'bg-surface text-brand hover:underline'
            }`
          }
        >
          {section.label}
        </NavLink>
      ))}
    </nav>
  );
}

/**
 * Which period the numbers cover, when they were worked out and how much of the period was
 * recorded: on every page with numbers, so no number is read without its period.
 */
export function StatisticsNotes({ meta }: { meta: StatisticsMeta }) {
  const note = collectionNote(meta);
  const last = new Date(new Date(meta.period.to).getTime() - 1).toISOString();
  return (
    <div className="mb-8 flex flex-col gap-1 text-sm">
      <p className="text-sm">
        <strong>Periode:</strong> {periodLabel(meta)}, {formatDate(meta.period.from)} t/m{' '}
        {formatDate(last)}. {generatedLabel(meta.generatedAt)}.
      </p>
      {note && (
        <p className="text-sm">
          <strong>Let op:</strong> {note}
        </p>
      )}
    </div>
  );
}
