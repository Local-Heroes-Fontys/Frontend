import type { MetricText } from '../statisticsText';
import { SOURCE_LABELS } from '../statisticsText';

interface Props {
  /** One metric, or more when a number builds on another (an opened page and its share, C1). */
  metric: MetricText | MetricText[];
  /** The period in words, e.g. from `periodLabel(meta)`, "de laatste 12 weken" or "vandaag". */
  period: string;
}

/**
 * "Uitleg (R1)" that opens what a number counts, its source and its period. The business plan asks
 * every number to carry them, so no one reads it as more than it is. Under every tile, chart and
 * list of the statistics.
 */
export function MetricExplanation({ metric, period }: Props) {
  const metrics = Array.isArray(metric) ? metric : [metric];
  const sources = [...new Set(metrics.map((item) => SOURCE_LABELS[item.source]))];
  return (
    <details className="text-sm print:hidden">
      <summary className="cursor-pointer font-semibold text-brand">
        Uitleg <span className="font-normal">({metrics.map((item) => item.id).join(', ')})</span>
      </summary>
      {metrics.map((item) => (
        <p key={item.id} className="mt-2 text-sm">
          {metrics.length > 1 && <strong>{item.id}: </strong>}
          {item.definition}
        </p>
      ))}
      <p className="mt-2 text-sm">
        Bron: {sources.join('; ')}. Periode: {period}.
      </p>
    </details>
  );
}
