import { formatCount, formatPercent } from '../../../shared/lib/format';
import type { ListingTotals, StatisticsMeta } from '../api';
import { comparisonText, METRICS, periodLabel } from '../statisticsText';
import { StatTile, StatTiles } from './StatTiles';

interface Props {
  totals: ListingTotals;
  meta: StatisticsMeta;
}

/**
 * From being shown to being contacted (K1, K2, C1, C2): for all clubs together or for one club.
 */
export function ListingTiles({ totals, meta }: Props) {
  const period = periodLabel(meta);
  const fromResults = totals.detailViewsFromResults.value;
  return (
    <StatTiles>
      <StatTile
        label="Getoond in resultaten"
        value={totals.impressions.value}
        comparison={comparisonText(totals.impressions, meta)}
        metric={METRICS.impressions}
        period={period}
      />
      <StatTile
        label="Activiteitpagina geopend"
        value={totals.detailViews.value}
        comparison={comparisonText(totals.detailViews, meta)}
        detail={
          fromResults === null
            ? undefined
            : `waarvan ${formatCount(fromResults)} vanuit de resultaten`
        }
        metric={METRICS.detailViews}
        period={period}
      />
      <StatTile
        label="Geopend na tonen"
        value={totals.resultsToDetailsRate}
        format={formatPercent}
        // Null with impressions measured: the activity was not shown at all, so no share.
        empty={totals.impressions.value === null ? 'Niet gemeten' : 'Niet getoond'}
        metric={METRICS.resultsToDetailsRate}
        period={period}
      />
      <StatTile
        label="Klikken op contactgegevens"
        value={totals.contactClicks.value}
        comparison={comparisonText(totals.contactClicks, meta)}
        metric={METRICS.contactClicks}
        period={period}
      />
      <StatTile
        label="Interesse getoond"
        value={totals.interests.value}
        comparison={comparisonText(totals.interests, meta)}
        metric={METRICS.interests}
        period={period}
      />
    </StatTiles>
  );
}
