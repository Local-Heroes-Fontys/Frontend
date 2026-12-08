/**
 * The navigation state that the sign-up page passes to the child step (flow screen M10), so that
 * "Je account is aangemaakt" only shows right after signing up: not after a reload, and not when the
 * parent opens the child step again later.
 */
export const ACCOUNT_CREATED = { accountCreated: true };

export function isAccountCreated(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'accountCreated' in state;
}
