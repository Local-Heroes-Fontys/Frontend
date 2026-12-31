import type { MetricText } from '../statisticsText';
import { SOURCE_LABELS } from '../statisticsText';

interface Props {
  metric: MetricText;
  /** The period in words, e.g. from `periodLabel(meta)`, "de laatste 12 weken" or "vandaag". */
  period: string;
}

/**
 * "Uitleg (R1)" that opens what a number counts, its source and its period. The business plan asks
 * every number to carry them, so no one reads it as more than it is. Under every tile, chart and
 * list of the statistics.
 */
export function MetricExplanation({ metric, period }: Props) {
  return (
    <details className="text-sm print:hidden">
      <summary className="cursor-pointer font-semibold text-brand">
        Uitleg <span className="font-normal">({metric.id})</span>
      </summary>
      <p className="mt-2 text-sm">{metric.definition}</p>
      <p className="mt-2 text-sm">
        Bron: {SOURCE_LABELS[metric.source]}. Periode: {period}.
      </p>
    </details>
  );
}
