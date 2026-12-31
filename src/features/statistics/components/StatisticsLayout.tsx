import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';

import { paths } from '../../../app/paths';
import { formatDate } from '../../../shared/lib/format';
import { SelectField } from '../../../shared/ui/FormFields';
import type { StatisticsMeta } from '../api';
import {
  collectionNote,
  generatedLabel,
  monthLabel,
  periodLabel,
  recentMonths,
} from '../statisticsText';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';

// The parts of the statistics in the order an administrator goes through them: the whole picture,
// what families look for, how clubs are found, financial help, what is on offer, and the reports.
const SECTIONS = [
  { to: paths.adminStatistics, label: 'Overzicht' },
  { to: paths.adminStatisticsDemand, label: 'Vraag van gezinnen' },
  { to: paths.adminStatisticsClubs, label: 'Clubs' },
  { to: paths.adminStatisticsFunding, label: 'Financiële hulp' },
  { to: paths.adminStatisticsOffer, label: 'Aanbod' },
  { to: paths.adminStatisticsReports, label: 'Rapporten' },
];

/**
 * The side navigation next to every statistics page and report (above it on a phone). Only the
 * page itself goes on paper (`print:hidden`), so a printed report has no navigation.
 */
export function StatisticsShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start print:block">
      <StatisticsNav />
      <div>{children}</div>
    </div>
  );
}

function StatisticsNav() {
  const [month] = useStatisticsMonth();
  return (
    <nav
      aria-label="Statistieken"
      className="flex flex-col gap-3 brand-shape bg-brand-dark p-4 lg:sticky lg:top-44 print:hidden"
    >
      <p className="px-3 pt-1 text-label font-semibold tracking-wide text-white/80 uppercase">
        Statistieken
      </p>
      <div className="flex flex-wrap gap-1 lg:flex-col">
        {SECTIONS.map((section) => (
          <NavLink
            key={section.to}
            // The month goes along, so every part shows the same month.
            to={withMonth(section.to, month)}
            // Only the overview needs `end`: a club's page still belongs to "Clubs".
            end={section.to === paths.adminStatistics}
            className={({ isActive }) =>
              `flex min-h-11 items-center rounded-md px-3 font-semibold no-underline focus-ring ${
                isActive ? 'bg-brand text-white' : 'text-white hover:bg-white/10'
              }`
            }
          >
            {section.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

interface Props {
  title: string;
  /** The question the page answers, under the title ("Hoe wordt Local Heroes gebruikt?"). */
  question: string;
  /** False on a page about today (Aanbod): then there is no month to choose. */
  hasMonth?: boolean;
  /** A link back above the title, as on the other admin pages ("Terug naar de clubs"). */
  back?: { to: string; label: string };
  children: ReactNode;
}

/**
 * A statistics page: the side navigation, the title with its question and the month to show (in
 * the URL, so the other parts keep it). The pages only add their numbers.
 */
export function StatisticsLayout({ title, question, hasMonth = true, back, children }: Props) {
  return (
    <StatisticsShell>
      <section>
        {back && (
          <p>
            <Link to={back.to}>{back.label}</Link>
          </p>
        )}
        <PageHeader title={title} intro={question}>
          {hasMonth && <MonthSelect />}
        </PageHeader>
        {children}
      </section>
    </StatisticsShell>
  );
}

/** The title and its question on the left, the choices (the month) on the right. */
export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      {children && <div className="flex flex-wrap items-end gap-4">{children}</div>}
    </div>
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
 * Which period the numbers cover, when they were worked out and how much of the period was
 * recorded: at the top of every page with numbers, so no number is read without its period.
 */
export function StatisticsNotes({ meta }: { meta: StatisticsMeta }) {
  const note = collectionNote(meta);
  const last = new Date(new Date(meta.period.to).getTime() - 1).toISOString();
  return (
    <div className="mb-8 flex flex-col gap-2">
      <p className="text-sm">
        <span>
          <strong>Periode:</strong> {periodLabel(meta)}, {formatDate(meta.period.from)} t/m{' '}
          {formatDate(last)}. {generatedLabel(meta.generatedAt)}.
        </span>
      </p>
      {note && (
        <p className="text-sm">
          <strong>Let op:</strong> {note}
        </p>
      )}
    </div>
  );
}

/**
 * A titled block of the dashboard (a chart, a list of bars), in the light blue of the cards, with
 * its explanation at the bottom.
 */
export function StatisticsBox({
  title,
  explanation,
  children,
}: {
  title: string;
  /** Usually a MetricExplanation. */
  explanation?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col gap-4 brand-shape bg-surface p-6 [print-color-adjust:exact]">
      <h2 className="text-xl">{title}</h2>
      {children}
      {explanation && <div className="mt-auto pt-2">{explanation}</div>}
    </div>
  );
}

/**
 * Boxes side by side on a laptop, under each other on a phone. `wide`: the first one twice as wide
 * (a chart next to a short list). The boxes in a row are the same height.
 */
export function StatisticsGrid({
  wide = false,
  children,
}: {
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`my-8 grid grid-cols-[minmax(0,1fr)] gap-6 ${
        wide ? 'xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : 'xl:grid-cols-2'
      }`}
    >
      {children}
    </div>
  );
}
