import type { ActivityDecision } from './api';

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
