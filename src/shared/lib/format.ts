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
