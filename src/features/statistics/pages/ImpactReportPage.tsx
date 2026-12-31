import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import type { FundingStatistics, OfferStatistics, OverviewStatistics } from '../api';
import { statisticsApi } from '../api';
import { ImpactIndicatorList } from '../components/ImpactIndicatorList';
import { ReportFigure, ReportFigures, ReportFrame, ReportPart } from '../components/ReportFrame';
import { csvFileName, downloadCsv } from '../csv';
import {
  collectionNote,
  generatedLabel,
  IMPACT_INDICATORS,
  IMPACT_STATUS_LABELS,
  monthLabel,
  periodTitle,
} from '../statisticsText';
import { useStatisticsMonth } from '../useStatisticsMonth';

interface ImpactReport {
  overview: OverviewStatistics;
  funding: FundingStatistics;
  offer: OfferStatistics;
}

/**
 * The impact indicators L1-L9 for funders and subsidy requests: per indicator whether it is
 * measured, with the numbers the app has. The business plan: a missing figure is never a 0, and
 * the report doesn't prove eligibility for a fund.
 */
export function ImpactReportPage() {
  const [month] = useStatisticsMonth();
  const report = useAsync(async (): Promise<ImpactReport> => {
    const [overview, funding, offer] = await Promise.all([
      statisticsApi.overview({ month }),
      statisticsApi.funding({ month }),
      statisticsApi.offer(),
    ]);
    return { overview, funding, offer };
  }, month);
  const data = report.data;

  return (
    <ReportFrame
      title="Impactrapport"
      audience="Voor fondsen en subsidieaanvragen."
      audienceType="external"
      onCsv={data ? () => downloadImpactReport(data) : undefined}
    >
      <AsyncContent state={report}>
        {({ overview, funding, offer }) => {
          const note = collectionNote(overview);
          return (
            <>
              <div className="flex flex-col gap-1">
                <h2>De impact van Local Heroes</h2>
                <p className="text-base">{periodTitle(overview)}</p>
                {note && <p className="text-sm">{note}</p>}
              </div>
              <ReportPart title="Wat de app meet">
                <ReportFigures>
                  <ReportFigure
                    value={offer.activities.live}
                    label={`activiteiten vandaag op Local Heroes, bij ${offer.clubs.withLiveActivity} clubs (L1)`}
                  />
                  <ReportFigure
                    value={overview.visits.value}
                    label="bezoeken, geen unieke mensen (L2)"
                  />
                  <ReportFigure
                    value={overview.newParentAccounts.value}
                    label="nieuwe ouderaccounts (L2)"
                  />
                  <ReportFigure
                    value={funding.infoViews.value}
                    label="keer de informatie over financiële hulp geopend (L3)"
                  />
                  <ReportFigure
                    value={funding.fundLinkClicks.value}
                    label="klikken naar een fonds, geen aanvragen (L3)"
                  />
                </ReportFigures>
              </ReportPart>
              <ReportPart title="De indicatoren">
                <ImpactIndicatorList />
              </ReportPart>
              <p className="text-sm">
                Dit rapport is bewijs bij een aanvraag. Het zegt niet dat Local Heroes voor een
                fonds in aanmerking komt, en ook niet dat een aanvraag aan alle eisen voldoet.
              </p>
            </>
          );
        }}
      </AsyncContent>
    </ReportFrame>
  );
}

function downloadImpactReport({ overview, funding, offer }: ImpactReport) {
  downloadCsv(csvFileName('impactrapport', overview.period.month), [
    ['Impactrapport'],
    ['Periode', monthLabel(overview.period.month), overview.period.complete ? '' : 'tot nu'],
    [generatedLabel(overview.generatedAt)],
    [],
    ['Meting', 'Aantal'],
    ['Live activiteiten vandaag (L1, S2)', offer.activities.live],
    ['Clubs met een live activiteit vandaag (L1, S1)', offer.clubs.withLiveActivity],
    ['Bezoeken (L2, R1)', overview.visits.value],
    ['Nieuwe ouderaccounts (L2, R3)', overview.newParentAccounts.value],
    ['Pagina financiële hulp geopend (L3, F1)', funding.infoViews.value],
    ['Klikken naar een fonds (L3, F4)', funding.fundLinkClicks.value],
    [],
    ['Indicator', 'Omschrijving', 'Status', 'Toelichting'],
    ...IMPACT_INDICATORS.map((indicator) => [
      indicator.id,
      indicator.title,
      IMPACT_STATUS_LABELS[indicator.status],
      indicator.note,
    ]),
  ]);
}
