import type { CostItem, Schedule } from '../activities/types';

/** What the club has filled in so far, as the form holds it (ages still as text). */
export interface ActivityDraft {
  name: string;
  description: string;
  minAge: string;
  maxAge: string;
  location: string;
  schedules: Schedule[];
  costItems: CostItem[];
}

/** A message per field, keyed like the Backend's field names (`schedules.0.endTime`). */
export type StepProblems = Record<string, string>;

// Mirrors the Backend's activityBodySchema (src/validators/activities.validator.ts).
const AMOUNT = /^\d{1,6}(\.\d{1,2})?$/;
const MAX_COST_ITEMS = 20;

/**
 * Checks one step of the activity form before "Volgende", so the club hears about a mistake on
 * that step and not after step 4. Only what the browser can't check itself (`required` it can):
 * lengths, the age range, an empty list, the format of an amount. The Backend checks everything
 * again when the form is sent; overlapping times only the Backend checks.
 */
export function checkStep(step: number, draft: ActivityDraft): StepProblems {
  const problems: StepProblems = {};

  if (step === 1) {
    lengthBetween(problems, 'name', draft.name, 3, 150, 'Een naam');
    lengthBetween(problems, 'description', draft.description, 10, 5000, 'Een omschrijving');
    const minAge = age(problems, 'minAge', draft.minAge);
    const maxAge = age(problems, 'maxAge', draft.maxAge);
    if (minAge !== undefined && maxAge !== undefined && minAge > maxAge) {
      problems.maxAge = 'De maximum leeftijd is lager dan de minimum leeftijd.';
    }
  }

  if (step === 2) {
    lengthBetween(problems, 'location', draft.location, 3, 255, 'Een locatie');
    if (draft.schedules.length === 0) problems.schedules = 'Voeg minstens één tijd toe.';
    draft.schedules.forEach((slot, index) => {
      // "HH:MM" strings compare in time order.
      if (slot.startTime >= slot.endTime) {
        problems[`schedules.${index}.endTime`] = 'De eindtijd moet na de begintijd liggen.';
      }
    });
  }

  if (step === 3) {
    if (draft.costItems.length > MAX_COST_ITEMS) {
      problems.costItems = `Hoogstens ${MAX_COST_ITEMS} kostenposten.`;
    }
    draft.costItems.forEach((item, index) => {
      lengthBetween(problems, `costItems.${index}.type`, item.type, 1, 100, 'Een soort');
      if (!AMOUNT.test(item.amount.trim())) {
        problems[`costItems.${index}.amount`] =
          'Schrijf het bedrag als 12.50: met een punt en hoogstens 2 cijfers erna.';
      }
    });
  }

  return problems;
}

/** The Backend trims text before it counts, so spaces alone don't count. */
function lengthBetween(
  problems: StepProblems,
  field: string,
  value: string,
  min: number,
  max: number,
  what: string,
) {
  const length = value.trim().length;
  if (length < min) {
    problems[field] = min === 1 ? `${what} is nodig.` : `${what} heeft minstens ${min} tekens.`;
  } else if (length > max) {
    problems[field] = `${what} heeft hoogstens ${max} tekens.`;
  }
}

/** A whole number from 0 to 99, or undefined (with a message) when it isn't one. */
function age(problems: StepProblems, field: string, value: string): number | undefined {
  const years = Number(value);
  if (value.trim() === '' || !Number.isInteger(years) || years < 0 || years > 99) {
    problems[field] = 'Vul een leeftijd in van 0 tot 99 jaar, zonder komma.';
    return undefined;
  }
  return years;
}
