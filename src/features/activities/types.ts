// Mirrors Backend src/types/activities.types.ts. Keep in step when the API changes.
import type { PaginatedResponse } from '../../shared/api/types';
import type {
  APPROVAL_STATUS_LABELS,
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
} from '../../shared/lib/labels';
import type { Sport } from '../sports/api';

export type ApprovalStatus = keyof typeof APPROVAL_STATUS_LABELS;
export type LocationType = keyof typeof LOCATION_TYPE_LABELS;
export type Weekday = keyof typeof WEEKDAY_LABELS;
export type CostFrequency = keyof typeof COST_FREQUENCY_LABELS;

export interface Schedule {
  dayOfWeek: Weekday;
  /** "HH:mm" */
  startTime: string;
  endTime: string;
}

export interface CostItem {
  /** Free text chosen by the club, e.g. "Contributie". */
  type: string;
  /** Euros as an exact string, e.g. "12.50". Never do arithmetic on it in JavaScript. */
  amount: string;
  frequency: CostFrequency;
}

export interface Activity {
  id: number;
  name: string;
  description: string;
  sport: Sport;
  club: {
    id: number;
    name: string;
    address: string;
    contactName: string | null;
    contactPhone: string | null;
    contactEmail: string | null;
  };
  minAge: number;
  maxAge: number;
  locationType: LocationType;
  location: string;
  schedules: (Schedule & { id: number })[];
  /** Empty = free. The items are never added up (Backend docs/activities.md). */
  costItems: (CostItem & { id: number })[];
  approvalStatus: ApprovalStatus;
  /** The administrator's note to the club (NEEDS_CHANGES, sometimes REJECTED). */
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /api/activities. `preview` is true for a visitor: only the first 2, `total` counts all. */
export interface ActivityList extends PaginatedResponse<Activity> {
  preview: boolean;
}

export interface ActivityFilters {
  sportId?: number;
  clubId?: number;
  age?: number;
  /** Parent only: that child's age and favourite sports. Can't be combined with `age`. */
  childId?: number;
  page?: number;
  pageSize?: number;
}

/** The body of POST and PUT /api/activities. PUT replaces everything. */
export interface ActivityInput {
  name: string;
  description: string;
  sportId: number;
  minAge: number;
  maxAge: number;
  locationType: LocationType;
  location: string;
  schedules: Schedule[];
  costItems: CostItem[];
}
