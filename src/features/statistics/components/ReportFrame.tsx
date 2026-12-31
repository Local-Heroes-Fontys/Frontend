import type { ReactNode } from 'react';

import { paths } from '../../../app/paths';
import { IS_DEVELOPMENT } from '../../../shared/config/env';
import { formatCount } from '../../../shared/lib/format';
import { ArrowTextLink } from '../../../shared/ui/ArrowTextLink';
import { Wordmark } from '../../../shared/ui/Wordmark';
import type { ReportCount } from '../api';
import { useStatisticsMonth, withMonth } from '../useStatisticsMonth';
import { MonthSelect, SimulatedBadge } from './StatisticsLayout';

interface Props {
  title: string;
  /** For whom the report is, e.g. "Voorbeeld: dit krijgt de club". */
  audience: string;
  /** False for a report about today. */
  hasMonth?: boolean;
  /** More choices next to the month, e.g. the club. */
  controls?: ReactNode;
  /** Downloads the report as CSV; left out while it loads. */
  onCsv?: () => void;
  /**
   * `external`: for a club, the municipality or a funder, so numbers from 1 to 4 are left out (the
   * Backend does that); `internal`: for the team.
   */
  audienceType: 'external' | 'internal';
  /** The report itself: what is printed. */
  children: ReactNode;
}

/**
 * A report as a page to print: the choices and buttons above it, the report in a white sheet with
 * the wordmark. Printing (or "Opslaan als pdf" in the print window) shows only the sheet: the site
 * header, footer and the controls are left off paper (`print:hidden`).
 */
export function ReportFrame({
  title,
  audience,
  hasMonth = true,
  controls,
  onCsv,
  audienceType,
  children,
}: Props) {
  const [month] = useStatisticsMonth();
  return (
    <section>
      <div className="flex flex-col gap-6 print:hidden">
        <div>
          <ArrowTextLink to={withMonth(paths.adminStatisticsReports, month)}>
            Alle rapporten
          </ArrowTextLink>
          <h1>{title}</h1>
          <p>{audience}</p>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          {IS_DEVELOPMENT && <SimulatedBadge />}
          {hasMonth && <MonthSelect />}
          {controls}
          <button type="button" onClick={onCsv} disabled={!onCsv}>
            Download CSV
          </button>
          <button type="button" className="button-primary" onClick={() => window.print()}>
            Printen of opslaan als pdf
          </button>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-6 brand-shape border border-surface bg-white p-6 shadow-lg md:p-10 print:mt-0 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <Wordmark variant="header" />
        {children}
        <p className="border-t border-muted pt-4 text-sm">
          {audienceType === 'external'
            ? 'Kleine aantallen (1 tot 4) laten we weg ("minder dan 5"), zodat niemand te herkennen is. '
            : 'Voor het team van Local Heroes, niet om te delen. '}
          Dit rapport bevat geen persoonsgegevens. We tellen bezoeken en klikken, geen mensen.
          {IS_DEVELOPMENT && ' Testomgeving: de cijfers kunnen gesimuleerd zijn.'}
        </p>
      </div>
    </section>
  );
}

/** The headline numbers of a report, side by side. */
export function ReportFigures({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-3 [print-color-adjust:exact]">{children}</div>;
}

/** One headline number: a count, a count from a report (maybe hidden), or null (not measured). */
export function ReportFigure({
  value,
  label,
  note,
}: {
  value: number | null | ReportCount;
  label: string;
  /** E.g. the change from the month before. */
  note?: string | null;
}) {
  const count = typeof value === 'object' && value !== null ? value : { value, hidden: false };
  return (
    <div className="flex flex-col gap-1 brand-shape bg-surface p-5">
      <span
        className={
          count.value === null
            ? 'text-xl font-bold text-body'
            : 'text-3xl leading-none font-black text-brand-dark'
        }
      >
        {count.hidden
          ? 'minder dan 5'
          : count.value === null
            ? 'niet gemeten'
            : formatCount(count.value)}
      </span>
      <span className="text-sm">{label}</span>
      {note && <span className="text-sm text-brand">{note}</span>}
    </div>
  );
}

/** A heading with its block inside a report (the sheet has no section margins). */
export function ReportPart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xl">{title}</h2>
      {children}
    </div>
  );
}
