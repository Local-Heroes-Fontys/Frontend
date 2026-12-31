// Every URL of the app in one place, so links never contain a hand-typed path.

export const paths = {
  home: '/',
  /** The "Hoe werkt het?" section on the home page (HomePage scrolls to it). */
  howItWorks: '/#hoe-werkt-het',
  activities: '/activiteiten',
  /** The list filtered by one sport (the sport cards on the home page). */
  activitiesForSport: (sportId: number) => `/activiteiten?sportId=${sportId}`,
  activity: (id: number | string) => `/activiteiten/${id}`,
  /** The list filtered by one child's age and favourite sports. */
  activitiesForChild: (childId: number) => `/activiteiten?childId=${childId}`,
  jeugdfonds: '/jeugdfonds',
  questionnaire: '/jeugdfonds/vragenlijst',

  login: '/inloggen',
  signup: '/aanmelden',
  signupChildStep: '/aanmelden/kind',
  changePassword: '/wachtwoord',

  // Parent. The profile page also lists the children.
  profile: '/mijn/profiel',
  newChild: '/mijn/kinderen/nieuw',
  editChild: (id: number | string) => `/mijn/kinderen/${id}`,
  savedActivities: (childId: number | string) => `/mijn/kinderen/${childId}/opgeslagen`,
  myInterests: '/mijn/interesses',

  // Club representative
  club: '/club',
  clubActivities: '/club/activiteiten',
  newClubActivity: '/club/activiteiten/nieuw',
  editClubActivity: (id: number | string) => `/club/activiteiten/${id}`,
  clubInterests: '/club/interesses',

  // Administrator
  adminClubs: '/beheer/clubs',
  adminNewClub: '/beheer/clubs/nieuw',
  adminClub: (id: number | string) => `/beheer/clubs/${id}`,
  adminActivities: '/beheer/activiteiten',
  adminActivity: (id: number | string) => `/beheer/activiteiten/${id}`,
  adminParents: '/beheer/ouders',
  adminFunds: '/beheer/fondsen',
  adminSports: '/beheer/sporten',

  // Administrator: statistics. The month is in the URL (`?maand=2026-11`, useStatisticsMonth).
  adminStatistics: '/beheer/statistieken',
  adminStatisticsDemand: '/beheer/statistieken/vraag',
  adminStatisticsClubs: '/beheer/statistieken/clubs',
  adminStatisticsClub: (id: number | string) => `/beheer/statistieken/clubs/${id}`,
  adminStatisticsFunding: '/beheer/statistieken/financiele-hulp',
  adminStatisticsOffer: '/beheer/statistieken/aanbod',
  adminStatisticsReports: '/beheer/statistieken/rapporten',
  adminMonthlyReport: '/beheer/statistieken/rapporten/maand',
  adminClubReport: (id: number | string) => `/beheer/statistieken/rapporten/club/${id}`,
  adminDemandReport: '/beheer/statistieken/rapporten/vraag',
  adminImpactReport: '/beheer/statistieken/rapporten/impact',
} as const;

const REDIRECT_PARAM = 'terug';

/** `/inloggen?terug=/activiteiten/3`: where to go after logging in or signing up. */
export function withRedirect(path: string, back: string): string {
  return `${path}?${REDIRECT_PARAM}=${encodeURIComponent(back)}`;
}

/**
 * The redirect target from the URL. Only paths inside this app (starting with one "/"), so a link
 * can't send the user to another website after logging in.
 */
export function readRedirect(search: URLSearchParams, fallback: string): string {
  const target = search.get(REDIRECT_PARAM);
  return target && target.startsWith('/') && !target.startsWith('//') ? target : fallback;
}
