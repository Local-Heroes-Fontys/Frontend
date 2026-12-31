import { formatCount } from '../../shared/lib/format';
import { MONTH_LABELS } from '../../shared/lib/labels';
import type { AgeGroup, Count, StatisticsMeta } from './api';

// The words of the statistics: what each number means, its period and its comparison. One place,
// so a tile, a report and a CSV export say the same (business plan: "each card carries its metric
// ID, definition, date range, filters, source and last refresh time").

export interface MetricText {
  /**
   * The id in the business plan's metric catalogue (R1, K2, ...). For developers only: users don't
   * know these codes, so they are never shown.
   */
  id: string;
  /** What exactly is counted, and what it doesn't prove. */
  definition: string;
  /** Where the number comes from (SOURCE_LABELS). */
  source: MetricSource;
}

/**
 * `events`: what the website records (statistic events, without personal data), so only from the
 * day recording started. `records`: the data of Local Heroes itself (accounts, activities,
 * interests), so also from before.
 */
export type MetricSource = 'events' | 'records';

export const SOURCE_LABELS: Record<MetricSource, string> = {
  events: 'metingen op de website, zonder persoonsgegevens',
  records: 'de gegevens van Local Heroes zelf (accounts, activiteiten, interesse)',
};

export const METRICS = {
  visits: {
    id: 'R1',
    source: 'events',
    definition:
      'Bezoeken aan de website. Na 30 minuten zonder activiteit begint een nieuw bezoek. Het zijn bezoeken, geen mensen: iemand die twee keer komt, telt twee keer.',
  },
  newParentAccounts: {
    id: 'R3',
    source: 'records',
    definition:
      'Ouderaccounts die in deze periode zijn aangemaakt. Een account is geen gezin en ook geen kind dat sport. Verwijderde accounts tellen niet meer mee.',
  },
  parentAccounts: {
    id: 'R3',
    source: 'records',
    definition:
      'Ouderaccounts die er aan het eind van de periode waren (verwijderde accounts tellen niet). Geblokkeerd: zoals het vandaag is.',
  },
  interests: {
    id: 'C2',
    source: 'records',
    definition:
      'Keren dat een ouder op "Toon interesse" drukte. Zo benadert een ouder een club: de club krijgt de gegevens die de ouder deelt (ouders zien geen telefoonnummer of e-mailadres van de club). Ingetrokken interesse telt niet meer mee.',
  },
  fundLinkClicks: {
    id: 'F4',
    source: 'events',
    definition:
      'Klikken op de aanvraaglink van een fonds (zoals het Jeugdfonds). Een klik is geen aanvraag en zegt niets over wie steun krijgt.',
  },
  infoViews: {
    id: 'F1',
    source: 'events',
    definition: 'Keren dat de pagina over financiële hulp werd geopend. Weergaven, geen mensen.',
  },
  questionnaireCompletions: {
    id: 'F3',
    source: 'events',
    definition:
      'Keren dat de Jeugdfonds-check helemaal is ingevuld. De antwoorden en de uitkomst bewaren we niet. Een ingevulde check is geen aanvraag en geen besluit.',
  },
  liveActivities: {
    id: 'S2',
    source: 'records',
    definition:
      'Activiteiten die ouders vandaag kunnen vinden: goedgekeurd, geen wijziging die wacht, en de club is niet geblokkeerd. Vandaag, niet per maand: oudere aantallen zijn niet bewaard.',
  },
  clubs: {
    id: 'S1',
    source: 'records',
    definition:
      'Clubs met een account, vandaag. Met een live activiteit: minstens één activiteit die ouders kunnen vinden.',
  },
  waitingForReview: {
    id: 'S3',
    source: 'records',
    definition:
      'Nieuwe of gewijzigde activiteiten die op een beoordeling wachten, vandaag. Clubs zelf worden niet beoordeeld.',
  },
  searches: {
    id: 'D1-D5',
    source: 'events',
    definition:
      'Zoekopdrachten in de activiteitenlijst met een sport, een leeftijd of een kind als filter. Een volgende pagina is geen nieuwe zoekopdracht. Zoekopdrachten zijn geen gezinnen: één ouder kan vaak zoeken.',
  },
  searchesWithoutResults: {
    id: 'D5',
    source: 'events',
    definition: 'Zoekopdrachten die geen enkele activiteit vonden.',
  },
  searchesWithFewResults: {
    id: 'D5',
    source: 'events',
    definition: 'Zoekopdrachten die maar 1 of 2 activiteiten vonden.',
  },
  sportsSearched: {
    id: 'D1',
    source: 'events',
    definition:
      'Zoekopdrachten per gekozen sport. De favoriete sporten van een kind tellen niet mee als gekozen sport.',
  },
  agesSearched: {
    id: 'D2',
    source: 'events',
    definition:
      'Zoekopdrachten per gekozen leeftijd, ook de leeftijd van een kind bij "voor dit kind". Dit is waar gezinnen naar zoeken, niet hoe oud alle bezoekers zijn. De hoogste leeftijdsgroep is nog niet afgesproken.',
  },
  topSearchesWithoutResults: {
    id: 'D5',
    source: 'events',
    definition:
      'De zoekopdrachten zonder resultaat, per sport en leeftijdsgroep. Zoekopdrachten voor een kind met favoriete sporten staan hier niet in (welke sporten dat waren, bewaren we niet), wel in de totalen. "Nu op Local Heroes": activiteiten die vandaag passen.',
  },
  impressions: {
    id: 'K1',
    source: 'events',
    definition:
      'Keren dat een activiteit in een geladen pagina met resultaten stond. Alleen de pagina die werd bekeken telt.',
  },
  detailViews: {
    id: 'K2',
    source: 'events',
    definition:
      'Keren dat de pagina van een activiteit werd geopend, ook via een link of bladwijzer. Weergaven, geen mensen.',
  },
  resultsToDetailsRate: {
    id: 'C1',
    source: 'events',
    definition:
      'Het deel van de keren getoond waarna de activiteit vanuit de resultaten werd geopend.',
  },
  detailsToInterestRate: {
    id: 'C2/K2',
    source: 'events',
    definition:
      'Het deel van de keren dat een activiteitpagina werd geopend waarna een ouder interesse toonde. Interesse kan alleen op die pagina, maar één ouder kan een pagina vaker openen.',
  },
  interestsByStatus: {
    id: 'C2',
    source: 'records',
    definition:
      'De interesse uit deze periode, met de status die de club er vandaag aan gaf. "Proefles afgesproken" zegt de club zelf; of de proefles doorging, weten we niet.',
  },
  fundsClicks: {
    id: 'F4',
    source: 'events',
    definition: 'Klikken op de aanvraaglink, per fonds dat er vandaag is.',
  },
  reviewQueue: {
    id: 'S3',
    source: 'records',
    definition: 'Wat op een beoordeling wacht, het langst wachtende eerst.',
  },
} satisfies Record<string, MetricText>;

/** "November 2026" for "2026-11". */
export function monthLabel(month: string): string {
  const [year, number] = month.split('-').map(Number);
  return `${MONTH_LABELS[(number ?? 1) - 1]} ${year}`;
}

/** The month a moment is in, as "2026-11" (in the browser's time zone, Amsterdam for the team). */
export function monthOf(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** The current month and the 11 before it, newest first, for the month choice. */
export function recentMonths(now = new Date()): string[] {
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
}

/** The period in words: "november 2026", or "november 2026 tot nu" while it runs. */
export function periodLabel({ period }: StatisticsMeta): string {
  const label = monthLabel(period.month).toLowerCase();
  return period.complete ? label : `${label} (tot nu)`;
}

/** The period as a heading: "November 2026", or "November 2026 (tot nu)" while it runs. */
export function periodTitle({ period }: StatisticsMeta): string {
  const label = monthLabel(period.month);
  return period.complete ? label : `${label} (tot nu)`;
}

/** A count in a table: "niet gemeten" for null, never 0. */
export function countText(value: number | null): string {
  return value === null ? 'niet gemeten' : formatCount(value);
}

/** What the comparison is about: "t.o.v. oktober" or "t.o.v. dezelfde dagen in oktober". */
function previousLabel({ period }: StatisticsMeta): string {
  const month = monthLabel(monthOf(period.previous.from)).split(' ')[0]?.toLowerCase();
  return period.complete ? `t.o.v. ${month}` : `t.o.v. dezelfde dagen in ${month}`;
}

/**
 * The change from the earlier period: a percentage, or the difference itself when the earlier
 * number was 0 ("a change from zero is shown as an absolute difference"). Null when there is no
 * fair comparison.
 */
export function comparisonText(count: Count, meta: StatisticsMeta): string | null {
  if (count.value === null || count.previous === null) return null;
  const difference = count.value - count.previous;
  const sign = difference > 0 ? '+' : difference < 0 ? '−' : '±';
  const change =
    count.previous === 0
      ? `${sign}${formatCount(Math.abs(difference))}`
      : `${sign}${Math.round(Math.abs(difference / count.previous) * 100)}%`;
  return `${change} ${previousLabel(meta)}`;
}

/** "4-6 jaar", "13 jaar en ouder". */
export function ageGroupLabel(group: AgeGroup): string {
  return group.maxAge === null
    ? `${group.minAge} jaar en ouder`
    : `${group.minAge}-${group.maxAge} jaar`;
}

/** "Bijgewerkt 31-12-2026 09:42": when the numbers were worked out. */
export function generatedLabel(generatedAt: string): string {
  const date = new Date(generatedAt);
  return `Bijgewerkt ${date.toLocaleDateString('nl-NL')} ${date.toLocaleTimeString('nl-NL', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

/** The note about how much of the period was recorded, or null when all of it was. */
export function collectionNote(meta: StatisticsMeta): string | null {
  if (meta.collection === 'NONE') {
    return 'In deze periode is nog niets gemeten. Waar "niet gemeten" staat, is dat geen 0.';
  }
  if (meta.collection === 'PARTIAL' && meta.collectedSince) {
    return `Er wordt gemeten sinds ${new Date(meta.collectedSince).toLocaleDateString('nl-NL')}: de eerste dagen van deze periode ontbreken.`;
  }
  return null;
}

/**
 * How far the app measures an impact indicator today. The business plan: "a report should
 * identify each indicator as measured, partly measured, not collected or awaiting follow-up".
 */
export type ImpactStatus = 'MEASURED' | 'PARTLY' | 'NOT_COLLECTED' | 'SURVEY' | 'EXTERNAL';

export const IMPACT_STATUS_LABELS: Record<ImpactStatus, string> = {
  MEASURED: 'Gemeten',
  PARTLY: 'Deels gemeten',
  NOT_COLLECTED: 'Nog niet gemeten',
  SURVEY: 'Vraagt een enquête',
  EXTERNAL: 'Andere bron',
};

export interface ImpactIndicator {
  /** L1-L9 in the business plan. Like the metric ids, for developers only and never shown. */
  id: string;
  title: string;
  /** The metrics of the catalogue it builds on (never shown, see `id`). */
  metrics: string;
  status: ImpactStatus;
  /** Why it has this status, or what it still needs. */
  note: string;
}

/** The social impact indicators L1-L9 of the business plan, with what the app can supply. */
export const IMPACT_INDICATORS: ImpactIndicator[] = [
  {
    id: 'L1',
    title: 'Clubs en activiteiten op Local Heroes, en hoeveel met volledige kosten en hulp',
    metrics: 'S1, S2, S4',
    status: 'PARTLY',
    note: 'Clubs en live activiteiten tellen we, voor vandaag. Clubs worden niet geverifieerd en er is nog geen controlelijst voor volledige kosten en financiële hulp.',
  },
  {
    id: 'L2',
    title: 'Bezoekers en ouderaccounts uit Eindhoven per maand',
    metrics: 'R1, R3',
    status: 'PARTLY',
    note: 'We tellen bezoeken, geen unieke mensen. Of een ouder in Eindhoven woont, vragen we niet.',
  },
  {
    id: 'L3',
    title: 'Weergaven van de Jeugdfonds-informatie en klikken naar een fonds',
    metrics: 'F1, F4',
    status: 'MEASURED',
    note: 'Gemeten sinds de start van de metingen. Het laat zien dat de informatie gebruikt wordt, niet dat die begrepen is.',
  },
  {
    id: 'L4',
    title: 'Proeflessen geboekt, en hoeveel daarvan doorgingen',
    metrics: 'C3, C4',
    status: 'NOT_COLLECTED',
    note: 'Er is nog geen proefles boeken in de app. "Proefles afgesproken" bij interesse zegt de club zelf.',
  },
  {
    id: 'L5',
    title: 'Proeflessen die binnen drie maanden tot lidmaatschap leiden',
    metrics: 'C3, C5',
    status: 'NOT_COLLECTED',
    note: 'Komt later: vraagt proefles boeken en een bevestiging van het lidmaatschap.',
  },
  {
    id: 'L6',
    title: 'Kinderen die na twaalf maanden nog sporten',
    metrics: 'geen',
    status: 'SURVEY',
    note: 'Alleen met een vervolgvraag aan ouders die daarvoor kiezen, met de groep, het aantal antwoorden en de noemer erbij.',
  },
  {
    id: 'L7',
    title: 'Ouders die de activiteit of het fonds zonder Local Heroes niet hadden gevonden',
    metrics: 'geen',
    status: 'SURVEY',
    note: 'Een enquête onder ouders. Het is hun eigen inschatting, geen bewijs van oorzaak en gevolg.',
  },
  {
    id: 'L8',
    title: 'Ouders die steun van een fonds aanvroegen of dat van plan zijn',
    metrics: 'geen',
    status: 'SURVEY',
    note: 'Een enquête, met aanvragen en plannen apart. Klikken naar een fonds zijn geen aanvragen.',
  },
  {
    id: 'L9',
    title: 'Kinderen in Eindhoven die door het Jeugdfonds worden geholpen',
    metrics: 'geen',
    status: 'EXTERNAL',
    note: 'Een jaarcijfer van buiten, met jaar en bron. Context, geen resultaat van Local Heroes.',
  },
];

/** A number from a report for outside the team: "minder dan 5" when it is hidden. */
export function reportCountText(count: { value: number | null; hidden: boolean }): string {
  return count.hidden ? 'minder dan 5' : countText(count.value);
}
