import type { Schedule } from '../activities/types';
import type { ActivityFormValues } from './activityForm';

/** A message per field, keyed like the Backend's field names (`schedules.0.endTime`). */
export type StepProblems = Record<string, string>;

// Mirrors the Backend's activityBodySchema (src/validators/activities.validator.ts).
const AMOUNT = /^\d{1,6}(\.\d{1,2})?$/;
const MAX_SCHEDULES = 14;
const MAX_COST_ITEMS = 20;

/**
 * Checks one step of the activity form before "Volgende", so the club hears about a mistake on
 * that step and not after step 4. Only what the browser can't check itself (`required` it can):
 * lengths, the age range, the number of rows, overlapping times, the format of an amount. The
 * Backend checks everything again when the form is sent.
 */
export function checkStep(step: number, draft: ActivityFormValues): StepProblems {
  const problems: StepProblems = {};

  if (step === 1) {
    lengthBetween(problems, 'name', draft.name, 3, 150, 'Een naam');
    lengthBetween(problems, 'description', draft.description, 10, 5000, 'Een omschrijving');
    const minAge = age(problems, 'minAge', draft.minAge);
    const maxAge = age(problems, 'maxAge', draft.maxAge);
    if (minAge !== undefined && maxAge !== undefined && minAge > maxAge) {
      // On minAge, where the Backend puts it too.
      problems.minAge = 'De minimum leeftijd is hoger dan de maximum leeftijd.';
    }
  }

  if (step === 2) {
    lengthBetween(problems, 'location', draft.location, 3, 255, 'Een locatie');
    if (draft.schedules.length === 0) problems.schedules = 'Voeg minstens één tijd toe.';
    if (draft.schedules.length > MAX_SCHEDULES) {
      problems.schedules = `Hoogstens ${MAX_SCHEDULES} tijden.`;
    }
    draft.schedules.forEach((slot, index) => {
      // "HH:MM" strings compare in time order.
      if (slot.startTime >= slot.endTime) {
        problems[`schedules.${index}.endTime`] = 'De eindtijd moet na de begintijd liggen.';
      } else if (draft.schedules.slice(0, index).some((earlier) => overlaps(earlier, slot))) {
        // On the later row, as the Backend does.
        problems[`schedules.${index}`] =
          'Deze tijd valt samen met een andere tijd op dezelfde dag.';
      }
    });
  }

  if (step === 3) {
    if (draft.costItems.length > MAX_COST_ITEMS) {
      problems.costItems = `Hoogstens ${MAX_COST_ITEMS} kostenposten.`;
    }
    draft.costItems.forEach((item, index) => {
      lengthBetween(problems, `costItems.${index}.type`, item.type, 1, 100, 'Een soort');
      // Not trimmed: the Backend doesn't trim amounts, so " 12.50" would pass here and fail there.
      if (!AMOUNT.test(item.amount)) {
        problems[`costItems.${index}.amount`] =
          'Schrijf het bedrag als 12.50: met een punt en hoogstens 2 cijfers erna.';
      }
    });
  }

  return problems;
}

/**
 * As the Backend: same day, and each starts before the other ends. Touching slots (17:00-18:00
 * and 18:00-19:00) are fine.
 */
function overlaps(a: Schedule, b: Schedule) {
  return a.dayOfWeek === b.dayOfWeek && a.startTime < b.endTime && b.startTime < a.endTime;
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
