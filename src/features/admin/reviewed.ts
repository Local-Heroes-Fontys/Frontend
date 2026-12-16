import { paths } from '../../app/paths';
import type { ActivityDecision } from './api';

/**
 * The queue's filter and page (its `?status=…&page=…`), passed to the review page as navigation
 * state, so "Terug naar de lijst" and a saved decision go back to the same view of the queue. The
 * club list does the same for "Terug naar de clubs".
 */
export function fromQueue(search: string): { queueSearch: string } {
  return { queueSearch: search };
}

/**
 * The list to go back to (the review queue unless another `list` is given): with the filter it
 * was opened from, or the plain list.
 */
export function queuePath(state: unknown, list: string = paths.adminActivities): string {
  if (typeof state === 'object' && state !== null && 'queueSearch' in state) {
    const { queueSearch } = state as { queueSearch: unknown };
    if (typeof queueSearch === 'string') return list + queueSearch;
  }
  return list;
}

/**
 * The navigation state the review page passes back to the review queue after a decision, so the
 * queue confirms it once ("„Zwemles A-diploma” is goedgekeurd."): not after a reload, and not when
 * the administrator opens the queue again later.
 */
export interface Reviewed {
  name: string;
  decision: ActivityDecision;
}

export function reviewedState(reviewed: Reviewed): { reviewed: Reviewed } {
  return { reviewed };
}

export function readReviewed(state: unknown): Reviewed | undefined {
  if (typeof state === 'object' && state !== null && 'reviewed' in state) {
    return (state as { reviewed: Reviewed }).reviewed;
  }
  return undefined;
}

/** What happened to the activity, after its name in the confirmation. */
export const REVIEWED_TEXT: Record<ActivityDecision, string> = {
  APPROVED: 'is goedgekeurd.',
  NEEDS_CHANGES: 'is teruggestuurd naar de club.',
  REJECTED: 'is afgewezen.',
};
