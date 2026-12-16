import { isApiError } from '../../shared/api/ApiError';
import { fieldError } from '../../shared/lib/forms';
import type {
  Activity,
  ActivityInput,
  CostItem,
  LocationType,
  Schedule,
} from '../activities/types';
import type { Sport } from '../sports/api';
import type { StepProblems } from './activityFormChecks';

// Turns an activity into form state and back, and describes the form's steps. Kept out of the
// components, which only export components (as clubForm.ts for ClubFields).

/**
 * The form state: every field as text, so empty inputs work (ages too, until they are sent).
 * Amounts stay strings like "12.50" (rule 9: never a number).
 */
export interface ActivityFormValues {
  name: string;
  description: string;
  sportId: string;
  minAge: string;
  maxAge: string;
  locationType: LocationType;
  location: string;
  schedules: Schedule[];
  costItems: CostItem[];
}

export const NEW_SLOT: Schedule = { dayOfWeek: 'WEDNESDAY', startTime: '17:00', endTime: '18:00' };
export const NEW_COST: CostItem = { type: '', amount: '', frequency: 'MONTHLY' };

/** The activity to edit as form state, or an empty form (with the first sport) for a new one. */
export function toActivityFormValues(
  initial: Activity | undefined,
  sports: Sport[],
): ActivityFormValues {
  return {
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    sportId: String(initial?.sport.id ?? sports[0]?.id ?? ''),
    minAge: String(initial?.minAge ?? ''),
    maxAge: String(initial?.maxAge ?? ''),
    locationType: initial?.locationType ?? 'OUTDOOR',
    location: initial?.location ?? '',
    // Only the fields the Backend accepts: the activity's rows also have an id.
    schedules: initial?.schedules.map(({ dayOfWeek, startTime, endTime }) => ({
      dayOfWeek,
      startTime,
      endTime,
    })) ?? [NEW_SLOT],
    costItems:
      initial?.costItems.map(({ type, amount, frequency }) => ({ type, amount, frequency })) ?? [],
  };
}

export function toActivityInput(values: ActivityFormValues): ActivityInput {
  return {
    name: values.name,
    description: values.description,
    sportId: Number(values.sportId),
    minAge: Number(values.minAge),
    maxAge: Number(values.maxAge),
    locationType: values.locationType,
    location: values.location,
    schedules: values.schedules,
    costItems: values.costItems,
  };
}

/**
 * The form in four short steps instead of one long page. Each step names the fields it shows, so a
 * Backend error on one of them sends the club back to that step. The last step is a check of
 * everything before it goes to the administrator.
 */
export const STEPS: { title: string; fields: string[] }[] = [
  { title: 'Over de activiteit', fields: ['name', 'description', 'sportId', 'minAge', 'maxAge'] },
  { title: 'Waar en wanneer', fields: ['locationType', 'location', 'schedules'] },
  { title: 'Kosten', fields: ['costItems'] },
  { title: 'Controleren en versturen', fields: [] },
];
export const LAST_STEP = STEPS.length;

/** The first step with a Backend error on one of its fields (incl. `schedules.0.startTime`). */
export function stepWithError(error: unknown): number | undefined {
  if (!isApiError(error)) return undefined;
  const invalid = error.details.map((issue) => issue.field);
  const index = STEPS.findIndex((step) =>
    step.fields.some((field) =>
      invalid.some((name) => name === field || name.startsWith(`${field}.`)),
    ),
  );
  return index === -1 ? undefined : index + 1;
}

/** The form's own message for a field (activityFormChecks), else the Backend's. */
export function fieldMessage(
  problems: StepProblems,
  error: unknown,
  field: string,
): string | undefined {
  return problems[field] ?? fieldError(error, field);
}
