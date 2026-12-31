import { http } from '../../shared/api/httpClient';
import type { INTEREST_STATUS_LABELS } from '../../shared/lib/labels';
import type { Sport } from '../sports/api';

// Mirrors Backend src/types/statistics.types.ts and src/validators/statistics.validator.ts
// (Backend docs/statistics.md). The metric ids in the comments (R1, D5, ...) are the ids of the
// business plan's metric catalogue.

type InterestStatus = keyof typeof INTEREST_STATUS_LABELS;

// ---------------------------------------------------------------------------
// Events: what visitors and parents do (POST /api/statistics/events, no login needed)
// ---------------------------------------------------------------------------

/** One event. Never anything about a person: the Backend stores no account, child or device. */
export type StatisticEvent =
  | { type: 'VISIT' }
  | { type: 'SEARCH'; sportId?: number; age?: number; childId?: number; resultCount: number }
  | { type: 'LISTING_IMPRESSION'; activityIds: number[] }
  | { type: 'DETAIL_VIEW'; activityId: number; fromResults: boolean }
  | { type: 'FUNDING_INFO_VIEW' }
  | { type: 'FUND_LINK_CLICK'; fundId: number };

// ---------------------------------------------------------------------------
// The dashboard (administrators only)
// ---------------------------------------------------------------------------

export interface DateRange {
  from: string;
  /** Exclusive. */
  to: string;
}

export interface StatisticsMeta {
  period: DateRange & {
    /** "2026-11" */
    month: string;
    /** False while the month runs: `to` is then the moment of the request. */
    complete: boolean;
    /** What `previous` values cover: the month before, or as many days of it. */
    previous: DateRange;
  };
  /** When the first event was recorded; null = nothing recorded yet. */
  collectedSince: string | null;
  /** NONE: nothing recorded in the period. PARTIAL: recording started during it. */
  collection: 'FULL' | 'PARTIAL' | 'NONE';
  /** When the numbers were worked out. */
  generatedAt: string;
}

/** `value` null: not measured (never shown as 0). `previous` null: no fair comparison. */
export interface Count {
  value: number | null;
  previous: number | null;
}

export interface WeekCount {
  /** The Monday, "2026-11-23". */
  weekStart: string;
  value: number | null;
  /** Cut off by the end of the period, or recording started during the week. */
  partial: boolean;
}

export interface ClubSummary {
  id: number;
  name: string;
  blocked: boolean;
}

/** `maxAge` null: and older. */
export interface AgeGroup {
  minAge: number;
  maxAge: number | null;
}

export interface OverviewStatistics extends StatisticsMeta {
  visits: Count;
  weeklyVisits: WeekCount[];
  newParentAccounts: Count;
  /** At the end of the period; blocked: today. */
  parentAccounts: { total: number; blockedNow: number };
  /** C2: "Toon interesse", the only way a parent reaches a club in the app. */
  interests: Count;
  fundLinkClicks: Count;
  offerToday: { liveActivities: number; clubsWithLiveActivity: number };
  attention: { searchesWithoutResults: number | null; activitiesWaitingForReview: number };
}

export interface SearchesWithoutResultsRow {
  sport: Sport | null;
  ageGroup: AgeGroup | null;
  searches: number;
  liveActivitiesToday: number;
}

export interface DemandStatistics extends StatisticsMeta {
  searches: Count;
  searchesWithoutResults: Count;
  searchesWithFewResults: Count;
  sports: { sport: Sport; searches: number }[];
  ageGroups: { ageGroup: AgeGroup; searches: number }[];
  topSearchesWithoutResults: SearchesWithoutResultsRow[];
}

export interface ListingCounts {
  impressions: number | null;
  detailViews: number | null;
  interests: number;
}

export interface ListingTotals {
  impressions: Count;
  detailViews: Count;
  detailViewsFromResults: Count;
  /** C1, 0 to 1; null without impressions. */
  resultsToDetailsRate: number | null;
  /** C2: "Toon interesse" sent to the club. */
  interests: Count;
  /** interests / detailViews, 0 to 1; null without views. */
  detailsToInterestRate: number | null;
}

export interface ClubsStatistics extends StatisticsMeta {
  totals: ListingTotals;
  data: (ListingCounts & { club: ClubSummary })[];
}

export interface ClubStatistics extends StatisticsMeta, ListingTotals {
  club: ClubSummary;
  interestsByStatus: { status: InterestStatus; interests: number }[];
  weeklyDetailViews: WeekCount[];
  activities: (ListingCounts & { activity: { id: number; name: string; live: boolean } })[];
}

export interface FundingStatistics extends StatisticsMeta {
  infoViews: Count;
  fundLinkClicks: Count;
  weeklyFundLinkClicks: WeekCount[];
  funds: { fund: { id: number; name: string }; clicks: number | null }[];
  questionnaireCompletions: Count;
}

export interface OfferStatistics {
  generatedAt: string;
  clubs: { total: number; blocked: number; withLiveActivity: number };
  activities: { live: number; waitingForReview: number; needsChanges: number };
  liveActivitiesBySport: { sport: Sport; activities: number }[];
  reviewQueue: {
    activity: { id: number; name: string };
    club: { id: number; name: string };
    submittedAt: string;
  }[];
}

/** In a report for outside the team. `hidden`: 1 to 4, left out for privacy. */
export interface ReportCount {
  value: number | null;
  hidden: boolean;
}

export interface ClubReport extends StatisticsMeta {
  club: { id: number; name: string };
  impressions: ReportCount;
  detailViews: ReportCount;
  interests: ReportCount;
  weeklyDetailViews: (Omit<WeekCount, 'value'> & { value: ReportCount })[];
  /** A part that the shown total would give away is hidden too. */
  activities: {
    activity: { id: number; name: string; live: boolean };
    impressions: ReportCount;
    detailViews: ReportCount;
    interests: ReportCount;
  }[];
}

export interface DemandReport extends StatisticsMeta {
  searches: number | null;
  searchesWithoutResults: number | null;
  searchesWithFewResults: number | null;
  sports: { sport: Sport; searches: ReportCount }[];
  ageGroups: { ageGroup: AgeGroup; searches: ReportCount }[];
  /** Only the rows with at least 5 searches. */
  topSearchesWithoutResults: SearchesWithoutResultsRow[];
}

/** Without a month the Backend takes the current one. */
type MonthQuery = { month?: string };

const BASE = '/admin/statistics';

export const statisticsApi = {
  /** Fire and forget: see useRecordStatistic, which is the only caller. */
  record: (event: StatisticEvent) => http.post<{ recorded: number }>('/statistics/events', event),

  overview: (query: MonthQuery) => http.get<OverviewStatistics>(`${BASE}/overview`, query),
  demand: (query: MonthQuery) => http.get<DemandStatistics>(`${BASE}/demand`, query),
  clubs: (query: MonthQuery) => http.get<ClubsStatistics>(`${BASE}/clubs`, query),
  club: (id: number, query: MonthQuery) => http.get<ClubStatistics>(`${BASE}/clubs/${id}`, query),
  funding: (query: MonthQuery) => http.get<FundingStatistics>(`${BASE}/funding`, query),
  /** Today; no month. */
  offer: () => http.get<OfferStatistics>(`${BASE}/offer`),
  clubReport: (id: number, query: MonthQuery) =>
    http.get<ClubReport>(`${BASE}/reports/club/${id}`, query),
  demandReport: (query: MonthQuery) => http.get<DemandReport>(`${BASE}/reports/demand`, query),
};
