import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

import type { Account } from '../auth/types';
import { useAuth } from '../auth/useAuth';
import type { StatisticEvent } from './api';
import { statisticsApi } from './api';

// Recording what visitors and parents do, for the administrators' statistics (Backend
// docs/statistics.md). Privacy by design: an event says WHAT happened, never who. No id of the
// browser or device is made or sent. The only thing kept in the browser is when this tab was last
// used (sessionStorage, gone when the tab closes), so a new visit is counted after 30 minutes
// without activity.

const LAST_SEEN_KEY = 'localHeroes.statistics.lastSeen';
/** The business plan: "the session ends after 30 minutes of inactivity". */
const SESSION_GAP_MS = 30 * 60 * 1000;

/**
 * Navigation state on a link from the results list to an activity, so the detail view counts as
 * "opened from the results" (C1). `<Link to={paths.activity(id)} state={FROM_RESULTS}>`.
 */
export const FROM_RESULTS = { fromResults: true } as const;

export function cameFromResults(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'fromResults' in state;
}

/**
 * The statistics are about families: club representatives and administrators looking at their own
 * pages would inflate them. The Backend ignores their events too; this saves the request.
 */
function isCounted(account: Account | null): boolean {
  return account === null || account.role === 'parent';
}

/** Never lets a failed event bother the user: statistics are not worth an error on the page. */
function send(event: StatisticEvent) {
  statisticsApi.record(event).catch(() => undefined);
}

/** Notes that the tab is used, and counts a visit when it wasn't for 30 minutes (or ever). */
function noteActivity() {
  const now = Date.now();
  const lastSeen = Number(sessionStorage.getItem(LAST_SEEN_KEY) ?? 0);
  sessionStorage.setItem(LAST_SEEN_KEY, String(now));
  if (now - lastSeen >= SESSION_GAP_MS) send({ type: 'VISIT' });
}

/** Whether events may be sent now: the login is known, and it is a visitor or a parent. */
function useCounting(): boolean {
  const { account, initializing } = useAuth();
  return !initializing && isCounted(account);
}

/**
 * Counts visits: every page change notes activity. Used once, in AppLayout. While the stored login
 * is checked at startup nothing is sent, so an administrator's first page doesn't count.
 */
export function useVisitTracking() {
  const counting = useCounting();
  const { pathname } = useLocation();
  useEffect(() => {
    if (counting) noteActivity();
  }, [counting, pathname]);
}

/** A function that records an event of a click (a contact detail, a fund's link). */
export function useRecordStatistic(): (event: StatisticEvent) => void {
  const counting = useCounting();
  return useCallback(
    (event: StatisticEvent) => {
      if (!counting) return;
      noteActivity();
      send(event);
    },
    [counting],
  );
}

/**
 * Records an event once per `key` when something is shown (a results page, a detail page). `event`
 * is null until there is something to record (e.g. while the data loads). The same key isn't sent
 * twice while the page stays open, also when React renders it again.
 */
export function useRecordOnShow(event: StatisticEvent | null, key: string) {
  const record = useRecordStatistic();
  const counting = useCounting();
  const recordedKey = useRef<string | null>(null);
  // The event is rebuilt every render; the key says when it is a different one.
  const eventRef = useRef(event);
  useEffect(() => {
    eventRef.current = event;
  });
  const ready = event !== null;

  useEffect(() => {
    if (!counting || !ready || !eventRef.current || recordedKey.current === key) return;
    recordedKey.current = key;
    record(eventRef.current);
  }, [counting, ready, key, record]);
}
