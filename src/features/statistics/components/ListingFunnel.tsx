import { formatCount, formatPercent } from '../../../shared/lib/format';
import type { ListingTotals, StatisticsMeta } from '../api';
import { comparisonText, METRICS, periodLabel } from '../statisticsText';
import { StatTile, StatTiles } from './StatTiles';

interface Props {
  totals: ListingTotals;
  meta: StatisticsMeta;
}

/**
 * The way a parent goes to a club, in three steps: the activity is shown in the results (K1), its
 * page is opened (K2) and the parent presses "Toon interesse" (C2). Parents don't see a club's
 * phone number or email, so an interest is the only way to reach a club. Each step says which
 * share of the step before it made it (C1 and interests per page opened). For all clubs together
 * or for one club.
 */
export function ListingFunnel({ totals, meta }: Props) {
  const period = periodLabel(meta);
  const fromResults = totals.detailViewsFromResults.value;
  return (
    <StatTiles ordered>
      <StatTile
        step="Stap 1 van 3"
        label="Getoond in de resultaten"
        value={totals.impressions.value}
        comparison={comparisonText(totals.impressions, meta)}
        metric={METRICS.impressions}
        period={period}
      />
      <StatTile
        step="Stap 2 van 3"
        label="Pagina van een activiteit geopend"
        value={totals.detailViews.value}
        comparison={comparisonText(totals.detailViews, meta)}
        detail={
          totals.resultsToDetailsRate === null || fromResults === null
            ? undefined
            : `${formatPercent(totals.resultsToDetailsRate)} van de keren getoond werd geopend (${formatCount(fromResults)} keer vanuit de resultaten)`
        }
        metric={[METRICS.detailViews, METRICS.resultsToDetailsRate]}
        period={period}
      />
      <StatTile
        step="Stap 3 van 3"
        label="Interesse getoond"
        value={totals.interests.value}
        comparison={comparisonText(totals.interests, meta)}
        detail={
          totals.detailsToInterestRate === null
            ? undefined
            : `${formatPercent(totals.detailsToInterestRate)} van de keren dat een pagina werd geopend`
        }
        metric={[METRICS.interests, METRICS.detailsToInterestRate]}
        period={period}
      />
    </StatTiles>
  );
}
