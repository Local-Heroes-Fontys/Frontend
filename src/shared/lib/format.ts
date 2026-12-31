/** A date from the API (ISO 8601) as the user reads it, e.g. "9-12-2026". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('nl-NL');
}

/**
 * An amount from the API as the user reads it, e.g. "€ 12.50". The amount stays the string the
 * Backend sent (rule 9: never a number); the non-breaking space keeps "€" and the amount on one
 * line.
 */
export function formatEuro(amount: string): string {
  return `€\u00A0${amount}`;
}

/** A count as the user reads it, with a dot for thousands: "4.812". */
export function formatCount(value: number): string {
  return value.toLocaleString('nl-NL');
}

/** A share from 0 to 1 as a percentage: "12%", or "2,6%" below 10%. */
export function formatPercent(share: number): string {
  const percent = share * 100;
  return `${percent.toLocaleString('nl-NL', { maximumFractionDigits: percent < 10 ? 1 : 0 })}%`;
}
