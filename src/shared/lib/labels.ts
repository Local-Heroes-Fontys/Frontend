// Dutch labels for the Backend's enum values. Users see Dutch; the API sends English constants.
// One place, so a label only has to change once.

export const APPROVAL_STATUS_LABELS = {
  PENDING: 'Wacht op goedkeuring',
  APPROVED: 'Goedgekeurd',
  REJECTED: 'Afgewezen',
  NEEDS_CHANGES: 'Aanpassen nodig',
} as const;

export const INTEREST_STATUS_LABELS = {
  NEW: 'Nieuw',
  CONTACTED: 'Contact opgenomen',
  TRIAL_ARRANGED: 'Proefles afgesproken',
  NOT_A_MATCH: 'Geen match',
} as const;

export const LOCATION_TYPE_LABELS = {
  INDOOR: 'Binnen',
  OUTDOOR: 'Buiten',
} as const;

export const WEEKDAY_LABELS = {
  MONDAY: 'Maandag',
  TUESDAY: 'Dinsdag',
  WEDNESDAY: 'Woensdag',
  THURSDAY: 'Donderdag',
  FRIDAY: 'Vrijdag',
  SATURDAY: 'Zaterdag',
  SUNDAY: 'Zondag',
} as const;

export const COST_FREQUENCY_LABELS = {
  ONE_TIME: 'Eenmalig',
  MONTHLY: 'Per maand',
  YEARLY: 'Per jaar',
} as const;

export const FUND_APPLICANT_LABELS = {
  CONTACT_PERSON: 'Een contactpersoon vraagt aan',
  PARENT_DIGID: 'Ouder vraagt zelf aan (DigiD)',
} as const;

/** How a parent tried to reach a club (the admin statistics). */
export const CONTACT_CHANNEL_LABELS = {
  PHONE: 'Telefoon',
  EMAIL: 'E-mail',
} as const;

export const MONTH_LABELS = [
  'Januari',
  'Februari',
  'Maart',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Augustus',
  'September',
  'Oktober',
  'November',
  'December',
] as const;

/** `{ value, label }` pairs for a <select>, in the order of the label object. */
export function toOptions<K extends string>(labels: Record<K, string>) {
  return (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));
}
